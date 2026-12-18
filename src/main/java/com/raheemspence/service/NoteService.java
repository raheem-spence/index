package com.raheemspence.service;

import com.raheemspence.dto.request.NoteRequest;
import com.raheemspence.dto.response.NoteResponse;
import com.raheemspence.dto.response.PublicNoteResponse;
import com.raheemspence.mapper.PublicNoteMapper;
import com.raheemspence.model.Course;
import com.raheemspence.model.Note;
import com.raheemspence.model.NoteAttachment;
import com.raheemspence.model.User;
import com.raheemspence.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.*;

@Service
public class NoteService {

    private static final Logger log = LoggerFactory.getLogger(NoteService.class);

    private final NoteRepository noteRepository;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final CourseMembershipRepository courseMembershipRepository;
    private final NoteAttachmentRepository noteAttachmentRepository;
    private final SavedNoteRepository savedNoteRepository;
    private final NoteReactionRepository noteReactionRepository;
    private final PermissionRepository permissionRepository;
    private final PublicNoteMapper publicNoteMapper;
    private final NoteAttachmentService noteAttachmentService;

    public NoteService(NoteRepository noteRepository,
                       UserRepository userRepository,
                       CourseRepository courseRepository,
                       CourseMembershipRepository courseMembershipRepository,
                       NoteAttachmentRepository noteAttachmentRepository,
                       SavedNoteRepository savedNoteRepository,
                       NoteReactionRepository noteReactionRepository,
                       PermissionRepository permissionRepository,
                       PublicNoteMapper publicNoteMapper,
                       NoteAttachmentService noteAttachmentService) {
        this.noteRepository = noteRepository;
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.courseMembershipRepository = courseMembershipRepository;
        this.noteAttachmentRepository = noteAttachmentRepository;
        this.savedNoteRepository = savedNoteRepository;
        this.noteReactionRepository = noteReactionRepository;
        this.permissionRepository = permissionRepository;
        this.publicNoteMapper = publicNoteMapper;
        this.noteAttachmentService = noteAttachmentService;
    }

    public List<NoteResponse> getAllNotes(Long userId) {
        List<Note> allNotes = noteRepository.findAllNotesAccessibleByUser(userId);

        if (allNotes.isEmpty()) {
            return Collections.emptyList();
        }

        List<Long> noteIds = new ArrayList<>();
        for (Note note : allNotes) {
            noteIds.add(note.getId());
        }

        List<Object[]> results = noteAttachmentRepository.countAttachmentsByNoteIds(noteIds);

        Map<Long, Long> attachmentCountMap = new HashMap<>();
        for (Object[] row : results) {
            Long noteId = (Long) row[0];
            Long count = (Long) row[1];
            attachmentCountMap.put(noteId, count);
        }

        List<NoteResponse> allNotesResponse = new ArrayList<>();

        for (Note note: allNotes) {
            NoteResponse noteResponse = new NoteResponse();

            noteResponse.setId(note.getId());
            noteResponse.setTitle(note.getTitle());
            noteResponse.setContent(note.getContent());
            noteResponse.setCreatedAt(note.getCreatedAt());
            noteResponse.setUpdatedAt(note.getUpdatedAt());
            noteResponse.setOwnerId(note.getOwner().getId());
            noteResponse.setOwnerFirstName(note.getOwner().getFirstName());
            noteResponse.setOwnerLastName(note.getOwner().getLastName());
            noteResponse.setCourseName(note.getCourse().getName());
            noteResponse.setCourseId(note.getCourse().getId());
            noteResponse.setAttachmentCount(attachmentCountMap.getOrDefault(note.getId(), 0L));

            allNotesResponse.add(noteResponse);
        }

        return allNotesResponse;
    }

    public List<NoteResponse> getRecentNotes(Long userId) {

        Pageable pageable = PageRequest.of(0, 5);

        List<Note> recentNotes = noteRepository.findAccessibleNotesByUserIdLimit5(userId, pageable);

        if (recentNotes.isEmpty()) {
            return Collections.emptyList();
        }

        List<Long> noteIds = new ArrayList<>();
        for (Note note : recentNotes) {
            noteIds.add(note.getId());
        }

        List<Object[]> results = noteAttachmentRepository.countAttachmentsByNoteIds(noteIds);

        Map<Long, Long> attachmentCountMap = new HashMap<>();
        for (Object[] row : results) {
            Long noteId = (Long) row[0];
            Long count = (Long) row[1];
            attachmentCountMap.put(noteId, count);
        }

        List<NoteResponse> recentNotesResponse = new ArrayList<>();

        for (Note note: recentNotes) {
            Long id = note.getId();
            String title = note.getTitle();
            String content = note.getContent();
            Instant createdAt = note.getCreatedAt();
            Instant updatedAt = note.getUpdatedAt();
            Long ownerId = note.getOwner().getId();
            String firstName = note.getOwner().getFirstName();
            String lastName = note.getOwner().getLastName();
            Long count = attachmentCountMap.getOrDefault(note.getId(), 0L);

            NoteResponse noteResponse = new NoteResponse();

            noteResponse.setId(id);
            noteResponse.setTitle(title);
            noteResponse.setContent(content);
            noteResponse.setCreatedAt(createdAt);
            noteResponse.setUpdatedAt(updatedAt);
            noteResponse.setOwnerId(ownerId);
            noteResponse.setOwnerFirstName(firstName);
            noteResponse.setOwnerLastName(lastName);
            noteResponse.setCourseId(note.getCourse().getId());
            noteResponse.setCourseName(note.getCourse().getName());
            noteResponse.setAttachmentCount(count);

            recentNotesResponse.add(noteResponse);

        }

        return recentNotesResponse;
    }

    public NoteResponse getNoteById(Long noteId) {
        Note note = noteRepository.findById(noteId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Note not found"));

        NoteResponse noteResponse = new NoteResponse();

        noteResponse.setTitle(note.getTitle());
        noteResponse.setContent(note.getContent());
        noteResponse.setId(note.getId());
        noteResponse.setCourseId(note.getCourse().getId());
        noteResponse.setCourseName(note.getCourse().getName());
        noteResponse.setOwnerFirstName(note.getOwner().getFirstName());
        noteResponse.setOwnerLastName(note.getOwner().getLastName());
        noteResponse.setCreatedAt(note.getCreatedAt());
        noteResponse.setUpdatedAt(note.getUpdatedAt());
        noteResponse.setOwnerId(note.getOwner().getId());
        noteResponse.setIsPublic(note.isPublic());
        noteResponse.setAttachmentCount(noteAttachmentRepository.countByNoteId(note.getId()));

        return noteResponse;
    }

    public List<NoteResponse> getNotesByCourseId(Long userId, Long courseId) {
        // Check if user is a member of the course
        if (!courseMembershipRepository.existsByUserIdAndCourseId(userId, courseId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You do not have access to course"
            );
        }

        // Get course
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Course not found")
                );

        // Get notes as a list
        List<Note> notes = noteRepository.findByCourseIdOrderByUpdatedAtDesc(courseId);


        if (notes.isEmpty()) {
            return Collections.emptyList();
        }

        List<Long> noteIds = new ArrayList<>();
        for (Note note : notes) {
            noteIds.add(note.getId());
        }

        List<Object[]> results = noteAttachmentRepository.countAttachmentsByNoteIds(noteIds);

        Map<Long, Long> attachmentCountMap = new HashMap<>();
        for (Object[] row : results) {
            Long noteId = (Long) row[0];
            Long count = (Long) row[1];
            attachmentCountMap.put(noteId, count);
        }

        // Create new list to store NoteResponse dto's
        List<NoteResponse> noteResponseList = new ArrayList<>();

        // Loop through list of notes and retrieve fields to populate NoteResponse dto's
        for (Note note: notes) {
            Long id = note.getId();
            String title = note.getTitle();
            String content = note.getContent();
            Instant createdAt = note.getCreatedAt();
            Instant updatedAt = note.getUpdatedAt();
            Long ownerId = note.getOwner().getId();
            String firstName = note.getOwner().getFirstName();
            String lastName = note.getOwner().getLastName();

            // Create NoteResponse dto
            NoteResponse noteResponse = new NoteResponse();

            // Populate dto
            noteResponse.setId(id);
            noteResponse.setTitle(title);
            noteResponse.setContent(content);
            noteResponse.setCreatedAt(createdAt);
            noteResponse.setUpdatedAt(updatedAt);
            noteResponse.setOwnerId(ownerId);
            noteResponse.setOwnerFirstName(firstName);
            noteResponse.setOwnerLastName(lastName);
            noteResponse.setCourseId(course.getId());
            noteResponse.setCourseName(course.getName());
            noteResponse.setAttachmentCount(attachmentCountMap.getOrDefault(note.getId(), 0L));

            // Add dto to list
            noteResponseList.add(noteResponse);
        }

        return noteResponseList;
    }

    public NoteResponse createNote(Long userId, Long courseId, NoteRequest noteRequest) {
        // Check if user is member of the course
        if (!courseMembershipRepository.existsByUserIdAndCourseId(userId, courseId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You do not have access to course"
            );
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"));

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Course not found")
                );

        Note note = new Note();


        note.setTitle(noteRequest.getTitle());
        note.setContent(noteRequest.getContent());
        note.setOwner(user);
        note.setCourse(course);

        Note savedNote = noteRepository.save(note);

        NoteResponse noteResponse = new NoteResponse();

        noteResponse.setTitle(savedNote.getTitle());
        noteResponse.setContent(savedNote.getContent());
        noteResponse.setOwnerId(userId);
        noteResponse.setOwnerFirstName(user.getFirstName());
        noteResponse.setOwnerLastName(user.getLastName());
        noteResponse.setCreatedAt(savedNote.getCreatedAt());
        noteResponse.setUpdatedAt(savedNote.getUpdatedAt());
        noteResponse.setId(savedNote.getId());
        noteResponse.setCourseId(course.getId());
        noteResponse.setCourseName(course.getName());

        return noteResponse;

    }

    @Transactional
    public void deleteNote(Long userId, Long noteId, Long courseId) {
        // Check if user is member of the course
        if (!courseMembershipRepository.existsByUserIdAndCourseId(userId, courseId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You do not have access to course"
            );
        }

        // Get note else throw exception 404 NOT FOUND
        Note note = noteRepository.findById(noteId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Note not found"));

        // Check if user is allowed to delete note else throw 403 FORBIDDEN
        if (!note.getOwner().getId().equals(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not allowed to delete this note"
            );
        }

        // Collect the S3 keys before the attachment rows are gone
        List<NoteAttachment> attachments = noteAttachmentRepository.findByNoteId(noteId);
        List<String> s3Keys = new ArrayList<>();
        for (NoteAttachment attachment : attachments) {
            s3Keys.add(attachment.getS3Key());
        }

        // Delete child rows first so the foreign keys to notes are not violated
        savedNoteRepository.deleteByNoteId(noteId);
        noteReactionRepository.deleteByNoteId(noteId);
        permissionRepository.deleteByNoteId(noteId);
        noteAttachmentRepository.deleteAll(attachments);
        noteRepository.delete(note);
        noteRepository.flush();

        // S3 objects are removed only once the database delete has committed, so a rollback
        // never leaves rows pointing at files that no longer exist
        if (s3Keys.isEmpty()) {
            return;
        }
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    deleteS3Objects(noteId, s3Keys);
                }
            });
        } else {
            deleteS3Objects(noteId, s3Keys);
        }
    }

    // Best-effort S3 cleanup: a failure is logged, never surfaced to the caller
    private void deleteS3Objects(Long noteId, List<String> s3Keys) {
        for (String s3Key : s3Keys) {
            try {
                noteAttachmentService.deleteS3Object(s3Key);
            } catch (Exception e) {
                log.warn("Failed to delete S3 object {} for deleted note {}", s3Key, noteId, e);
            }
        }
    }

    public NoteResponse updateNote(Long userId, Long noteId, Long courseId, NoteRequest noteRequest) {
        // Check if user is member of the course
        if (!courseMembershipRepository.existsByUserIdAndCourseId(userId, courseId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You do not have access to course"
            );
        }

        // Get note else throw exception 404 NOT FOUND
        Note note = noteRepository.findById(noteId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Note not found"));

        // Check if user is allowed to update note else throw 403 FORBIDDEN
        if (!note.getOwner().getId().equals(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
            "You are not allowed to update this note"
            );
        }

        // Get course
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Course not found")
                );


        // Set title and content from NoteRequest
        note.setTitle(noteRequest.getTitle());
        note.setContent(noteRequest.getContent());
        note.setCourse(course);

        Note savedNote = noteRepository.save(note);

        NoteResponse noteResponse = new NoteResponse();
        noteResponse.setId(savedNote.getId());
        noteResponse.setTitle(savedNote.getTitle());
        noteResponse.setContent(savedNote.getContent());
        noteResponse.setOwnerId(savedNote.getOwner().getId());
        noteResponse.setOwnerFirstName(savedNote.getOwner().getFirstName());
        noteResponse.setOwnerLastName(savedNote.getOwner().getLastName());
        noteResponse.setCreatedAt(savedNote.getCreatedAt());
        noteResponse.setCourseName(course.getName());
        noteResponse.setCourseId(courseId);
        noteResponse.setUpdatedAt(savedNote.getUpdatedAt());

        return noteResponse;
    }

    public record UpdateShareStatusRequest( boolean isPublic ) {}

    public record NoteShareResponse(
            Long noteId,
            boolean isPublic
    ){}

    @Transactional
    public NoteShareResponse togglePublicAccess(Long noteId, Long userId, UpdateShareStatusRequest request) {
        // find note, if not return 404
        Note note = noteRepository.findById(noteId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Note not found"));

        // verity user is owner and can change the public access field
        if (!note.getOwner().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not authorized to alter this note");
        }

        // change the public access field and return NoteShareResponse dto
        note.setPublic(request.isPublic());
        return new NoteShareResponse(note.getId(), note.isPublic());
    }

    @Transactional(readOnly = true)
    public PublicNoteResponse getPublicNote(Long noteId) {
        // find note, if not found return 404
        Note note = noteRepository.findById(noteId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Note not found"));

        // if public access is false, return 404
        if (!note.isPublic()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Note not public");
        }

        // return public note response
        return publicNoteMapper.mapToPublicNoteResponse(note);
    }
}


