package com.orbit.controller;

import com.orbit.model.dto.CreatePostRequest;
import com.orbit.model.dto.PostDTO;
import com.orbit.model.dto.VoteRequest;
import com.orbit.model.entity.User;
import com.orbit.model.enums.TargetType;
import com.orbit.service.PostService;
import com.orbit.service.VoteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;
    private final VoteService voteService;

    /**
     * GET /api/posts/nearby?lat=...&lng=...&radius=1000&page=0&size=30
     */
    @GetMapping("/nearby")
    public ResponseEntity<List<PostDTO>> getNearbyPosts(
        @RequestParam double lat,
        @RequestParam double lng,
        @RequestParam(defaultValue = "1000") int radius,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "30") int size
    ) {
        List<PostDTO> posts = postService.getNearbyPosts(lat, lng, radius, page, size);
        return ResponseEntity.ok(posts);
    }

    /**
     * GET /api/posts/{id}?lat=...&lng=...
     */
    @GetMapping("/{id}")
    public ResponseEntity<PostDTO> getPost(
        @PathVariable UUID id,
        @RequestParam(defaultValue = "0") double lat,
        @RequestParam(defaultValue = "0") double lng
    ) {
        PostDTO post = postService.getPostById(id, lat, lng);
        return ResponseEntity.ok(post);
    }

    /**
     * POST /api/posts
     */
    @PostMapping
    public ResponseEntity<PostDTO> createPost(
        @AuthenticationPrincipal User user,
        @Valid @RequestBody CreatePostRequest request
    ) {
        PostDTO post = postService.createPost(user, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(post);
    }

    /**
     * DELETE /api/posts/{id}
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePost(
        @AuthenticationPrincipal User user,
        @PathVariable UUID id
    ) {
        postService.deletePost(id, user);
        return ResponseEntity.noContent().build();
    }

    /**
     * POST /api/posts/{id}/vote
     */
    @PostMapping("/{id}/vote")
    public ResponseEntity<Map<String, String>> voteOnPost(
        @AuthenticationPrincipal User user,
        @PathVariable UUID id,
        @Valid @RequestBody VoteRequest request
    ) {
        String result = voteService.vote(user, id, TargetType.POST, request.voteType());
        return ResponseEntity.ok(Map.of("status", result));
    }
}
