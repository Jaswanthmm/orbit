package com.orbit.model.entity;

import com.orbit.model.enums.UserRole;
import jakarta.persistence.*;
import lombok.*;
import org.locationtech.jts.geom.Point;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "phone_hash", nullable = false, length = 64)
    private String phoneHash;

    @Column(nullable = false, length = 50)
    private String alias;

    @Column(name = "firebase_uid", nullable = false, unique = true, length = 128)
    private String firebaseUid;

    @Column(name = "password_hash")
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, columnDefinition = "user_role")
    private UserRole role = UserRole.USER;

    @Column(columnDefinition = "geography(Point, 4326)")
    private Point location;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "last_active", nullable = false)
    private Instant lastActive;

    @Column(nullable = false)
    private Boolean banned = false;

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.lastActive = now;
        if (this.role == null) this.role = UserRole.USER;
        if (this.banned == null) this.banned = false;
    }
}
