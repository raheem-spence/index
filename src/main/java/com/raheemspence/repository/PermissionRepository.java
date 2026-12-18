package com.raheemspence.repository;

import com.raheemspence.model.Permission;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PermissionRepository extends JpaRepository<Permission, Long> {

    // remove every permission granted on a note (used when deleting the note)
    void deleteByNoteId(Long noteId);
}
