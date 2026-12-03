package com.raheemspence.service;

import com.raheemspence.model.Course;
import com.raheemspence.model.CourseMembership;
import com.raheemspence.model.Note;
import com.raheemspence.model.User;
import com.raheemspence.repository.CourseMembershipRepository;
import com.raheemspence.repository.CourseRepository;
import com.raheemspence.repository.NoteRepository;
import com.raheemspence.repository.UserRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;


import java.util.List;
import java.util.Optional;
import java.util.stream.Stream;


@Service
public class DemoSeedService {

    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final CourseMembershipRepository courseMembershipRepository;
    private final NoteRepository noteRepository;
    private final PasswordEncoder passwordEncoder;

    private static final String DEMO_USER_EMAIL = "alex.rivera@bates.edu";
    private static final String DEMO_PEER_USER_1 = "jordan.chen@bates.edu";
    private static final String DEMO_PEER_USER_2 = "maya.patel@bates.edu";
    private static final String DEMO_PEER_USER_3 = "samatar.oconner@bates.edu";

    private static final String DEMO_PASSWORD = "DemoUserPassword123!$";

    private static final String DEMO_SCHOOL = "Bates College";
    private static final String DEMO_COURSE_1 = "Organic Chemistry I/Lab";
    private static final String DEMO_COURSE_2 = "Multivariable Calculus";

    private static final String DEMO_COURSE_1_JOIN_CODE = "CHM217";
    private static final String DEMO_COURSE_2_JOIN_CODE = "MTH206";

    private static final String DEMO_NOTE_1_MATH_TITLE = "Lagrange Multipliers & Constrained Optimization";
    private static final String DEMO_NOTE_1_MATH_CONTENT = """
            Summary for Exam 2 preparation on constrained boundary extrema.
            
            Core Setup:
            To find the local extrema of f(x, y, z) subject to constraint g(x, y, z) = k, we solve the system where gradient vectors are parallel:
            ∇f = λ∇g, with g(x, y, z) = k.
            
            Key Steps & Calculation Tricks:
            1. Compute partial derivatives for both f and g: fx = λgx, fy = λgy, fz = λgz.
            2. Eliminate λ early: Divide the equations (e.g., fx / fy = gx / gy) or solve directly for λ in terms of variables before substituting into the constraint equation.
            3. Don't forget boundary checks: Evaluate critical points against the boundary curve to distinguish absolute maxima from minima.
            
            Two Constraints Case:
            If we have both g(x, y, z) = c and h(x, y, z) = d, use two multipliers:
            ∇f = λ∇g + μ∇h. Solve the resulting 5-equation system.
            """;

    private static final String DEMO_NOTE_2_MATH_TITLE = "Green's Theorem vs. Stokes' Theorem Summary";
    private static final String DEMO_NOTE_2_MATH_CONTENT = """
            Quick cheat sheet comparing 2D and 3D circulation theorems before problem set 6 is due.
            
            Green's Theorem (2D Circulation & Flux):
            Relates a line integral around a positively oriented, simple closed curve C to a double integral over the enclosed region D:
            ∮ (P dx + Q dy) = ∬ (∂Q/∂x - ∂P/∂y) dA.
            
            Stokes' Theorem (3D Surface Curl):
            Extends Green's Theorem into three dimensions. The circulation of vector field F along boundary curve C equals the surface integral of the curl of F across surface S:
            ∮ F · dr = ∬ (curl F) · n dS.
            
            Orientation Rule:
            Right-hand rule check: As you walk along curve C with your head pointing in the direction of the unit normal vector n, the surface S must stay to your left.
            """;

    private static final String DEMO_NOTE_1_CHEM_TITLE = "SN1 vs. SN2 Mechanism Comparison & Solvent Effects";
    private static final String DEMO_NOTE_1_CHEM_CONTENT = """
            Review chart from Tuesday's lecture on nucleophilic substitution pathways.
            
            1. Substrate Sterics & Rates:
            • SN2 (Bimolecular, concerted): Methyl > 1° > 2° (3° does not react due to steric hindrance preventing backside attack).
            • SN1 (Unimolecular, step-wise via carbocation intermediate): 3° > 2° > 1° (governed purely by carbocation stability and hyperconjugation).
            
            2. Solvent Effects (High yield exam topic!):
            • Polar Aprotic (Acetone, DMSO, DMF, acetonitrile): Drastically speeds up SN2. Solvates the counter-cation while leaving nucleophile anions "naked" and reactive.
            • Polar Protic (H2O, EtOH, MeOH): Favors SN1. Stabilizes carbocation and leaving group transitions via hydrogen bonding.
            
            3. Stereochemistry:
            • SN2 gives complete Walden inversion (100% inversion of configuration).
            • SN1 produces a racemic mixture (retention + inversion) due to planar sp2 intermediate.
            """;

    private static final String DEMO_NOTE_2_CHEM_TITLE = "Lab 4: Distillation Curves & TLC Rf Analysis";
    private static final String DEMO_NOTE_2_CHEM_CONTENT = """
            Summary of observations from the fractional vs. simple distillation of our cyclohexane and toluene mixture.
            
            Distillation Observations:
            • Simple distillation gave a gradual temperature climb without clear plateau separation.
            • Fractional distillation with the copper-mesh packed column yielded a distinct plateau at 81°C (pure cyclohexane) followed by a sharp drop and second plateau at 110°C (toluene).
            
            Thin-Layer Chromatography (TLC):
            • Silica gel stationary phase (polar) with 4:1 hexanes/ethyl acetate mobile phase.
            • Visualization under 254 nm UV light.
            • Rf value for alcohol spot: 0.32 (hydrogen-bonds strongly to silica).
            • Rf value for alkyl halide: 0.78 (elutes rapidly with nonpolar solvent front).
            
            Reminder for lab report: Make sure to include the temperature vs. cumulative volume graph in the appendix.
            """;


    public DemoSeedService(UserRepository userRepository,
                           CourseRepository courseRepository,
                           CourseMembershipRepository courseMembershipRepository,
                           NoteRepository noteRepository,
                           PasswordEncoder passwordEncoder)
    {
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.courseMembershipRepository = courseMembershipRepository;
        this.noteRepository = noteRepository;
        this.passwordEncoder = passwordEncoder;
    }

    private User getOrCreateUser(String email, String firstName, String lastName, String rawPassword) {
        return userRepository.findByEmail(email)
                .orElseGet(() -> {
                    User newUser = new User();
                    newUser.setFirstName(firstName);
                    newUser.setLastName(lastName);
                    newUser.setEmail(email);
                    newUser.setPasswordHash(passwordEncoder.encode(rawPassword));
                    return userRepository.save(newUser);
                });
    }

    private Course getOrCreateCourse(String courseName, String school, User creator, String joinCode) {
        return courseRepository.findByJoinCode(joinCode)
                .orElseGet(() -> {
                    Course newCourse = new Course();
                    newCourse.setName(courseName);
                    newCourse.setJoinCode(joinCode);
                    newCourse.setSchool(school);
                    newCourse.setCreator(creator);
                    Course savedCourse = courseRepository.save(newCourse);

                    CourseMembership courseMembership = new CourseMembership();
                    courseMembership.setUser(creator);
                    courseMembership.setCourse(savedCourse);
                    courseMembershipRepository.save(courseMembership);

                    return savedCourse;
                });
    }

    private CourseMembership ensureMembership(User user, Course course) {
        return courseMembershipRepository.findByUserIdAndCourseId(user.getId(), course.getId())
                .orElseGet(() -> {
                    CourseMembership courseMembership = new CourseMembership();
                    courseMembership.setCourse(course);
                    courseMembership.setUser(user);
                    return courseMembershipRepository.save(courseMembership);
                });
    }

    private Note getOrCreateNote(String title, String content, Course course, User owner) {
        return noteRepository.findByCourseIdAndTitle(course.getId(), title)
                .orElseGet(() -> {
                    Note newNote = new Note();
                    newNote.setOwner(owner);
                    newNote.setContent(content);
                    newNote.setTitle(title);
                    newNote.setCourse(course);
                    return noteRepository.save(newNote);
                });
    }

/*  this annotation ensures Atomicity(all-or-nothing) meaning if the server crashes or an unexpected database error
   happens while create Note #3 for example, this annotation automatically rolls back the entire batch so you are never
   left with a half-seeded demo workspace
 */

    @Transactional
    public User seedDemoWorkspace() {
        User alex =  getOrCreateUser(DEMO_USER_EMAIL, "Alex", "Rivera", DEMO_PASSWORD);
        User jordan = getOrCreateUser(DEMO_PEER_USER_1,"Jordan", "Chen", DEMO_PASSWORD);
        User maya = getOrCreateUser(DEMO_PEER_USER_2, "Maya", "Patel", DEMO_PASSWORD);
        User samatar = getOrCreateUser(DEMO_PEER_USER_3, "Samatar", "O'Connor", DEMO_PASSWORD);

        Course organicChemistry = getOrCreateCourse(DEMO_COURSE_1, DEMO_SCHOOL, alex, DEMO_COURSE_1_JOIN_CODE);
        Course multivariableCalculus = getOrCreateCourse(DEMO_COURSE_2, DEMO_SCHOOL, jordan, DEMO_COURSE_2_JOIN_CODE);

        ensureMembership(alex, organicChemistry);
        ensureMembership(jordan, organicChemistry);
        ensureMembership(maya, organicChemistry);
        ensureMembership(samatar, organicChemistry);

        ensureMembership(alex, multivariableCalculus);
        ensureMembership(jordan, multivariableCalculus);
        ensureMembership(maya, multivariableCalculus);
        ensureMembership(samatar, multivariableCalculus);

        getOrCreateNote(DEMO_NOTE_1_CHEM_TITLE, DEMO_NOTE_1_CHEM_CONTENT, organicChemistry, alex);
        getOrCreateNote(DEMO_NOTE_2_CHEM_TITLE, DEMO_NOTE_2_CHEM_CONTENT, organicChemistry, maya);
        getOrCreateNote(DEMO_NOTE_1_MATH_TITLE, DEMO_NOTE_1_MATH_CONTENT, multivariableCalculus, jordan);
        getOrCreateNote(DEMO_NOTE_2_MATH_TITLE, DEMO_NOTE_2_MATH_CONTENT, multivariableCalculus, samatar);

        return alex;
    }

    @Scheduled(cron = "0 0 * * * *")
    @Transactional
    public void resetHourly() {
        Optional<Course> chemCourse = courseRepository.findByJoinCode(DEMO_COURSE_1_JOIN_CODE);
        Optional<Course> mathCourse = courseRepository.findByJoinCode(DEMO_COURSE_2_JOIN_CODE);
        Optional<User> alex = userRepository.findByEmail(DEMO_USER_EMAIL);

        if (chemCourse.isEmpty() || mathCourse.isEmpty() || alex.isEmpty()) {
            seedDemoWorkspace();
            return;
        }

        // Remove junk notes created that are not one of the baseline notes
        List<String> baselineTitles = List.of(
                DEMO_NOTE_1_CHEM_TITLE,
                DEMO_NOTE_2_CHEM_TITLE,
                DEMO_NOTE_1_MATH_TITLE,
                DEMO_NOTE_2_MATH_TITLE
        );

        List<Note> chemNotes = noteRepository.findByCourseIdOrderByUpdatedAtDesc(chemCourse.get().getId());
        List<Note> mathNotes = noteRepository.findByCourseIdOrderByUpdatedAtDesc(mathCourse.get().getId());
        List<Note> allNotes = Stream.concat(chemNotes.stream(), mathNotes.stream()).toList();

        List<Note> junkNotes = allNotes.stream()
                .filter(n -> !baselineTitles.contains(n.getTitle()))
                        .toList();

        noteRepository.deleteAll(junkNotes);


        // Restore notes if present but edited
        noteRepository.findByCourseIdAndTitle(chemCourse.get().getId(), DEMO_NOTE_1_CHEM_TITLE)
                .ifPresent(note -> {
                    note.setContent(DEMO_NOTE_1_CHEM_CONTENT);
                    noteRepository.save(note);
                });

        noteRepository.findByCourseIdAndTitle(chemCourse.get().getId(), DEMO_NOTE_2_CHEM_TITLE)
                .ifPresent(note -> {
                    note.setContent(DEMO_NOTE_2_CHEM_CONTENT);
                    noteRepository.save(note);
                });

        noteRepository.findByCourseIdAndTitle(mathCourse.get().getId(), DEMO_NOTE_1_MATH_TITLE)
                .ifPresent(note -> {
                    note.setContent(DEMO_NOTE_1_MATH_CONTENT);
                    noteRepository.save(note);
                });

        noteRepository.findByCourseIdAndTitle(mathCourse.get().getId(), DEMO_NOTE_2_MATH_TITLE)
                .ifPresent(note -> {
                    note.setContent(DEMO_NOTE_2_MATH_CONTENT);
                    noteRepository.save(note);
                });

        // Find extra junk courses created by Alex (demo user)
        List<Course> allCourses = courseRepository.findByCreatorId(alex.get().getId());

        List<Course> junkCourses = allCourses.stream()
                .filter(c -> !c.getJoinCode().equalsIgnoreCase(DEMO_COURSE_1_JOIN_CODE))
                .toList();

        // Delete child entities first
        for (Course junkCourse : junkCourses) {
            // Delete all notes inside this junk course
            List<Note> courseNotes = noteRepository.findByCourseIdOrderByUpdatedAtDesc(junkCourse.getId());
            if (!courseNotes.isEmpty()) {
                noteRepository.deleteAll(courseNotes);
            }

            // Delete all student memberships for this junk course
            List<CourseMembership> courseMemberships = courseMembershipRepository.findByCourseId(junkCourse.getId());
            if (!courseMemberships.isEmpty()) {
                courseMembershipRepository.deleteAll(courseMemberships);
            }

            // Safe to delete junk course now
            courseRepository.delete(junkCourse);
        }

        seedDemoWorkspace();
    }
}
