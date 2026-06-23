package com.orbit.controller;

import com.orbit.model.dto.CommentDTO;
import com.orbit.model.dto.CreateCommentRequest;
import com.orbit.model.dto.VoteRequest;
import com.orbit.model.entity.User;
import com.orbit.model.enums.TargetType;
import com.orbit.service.CommentService;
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
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;
    private final VoteService voteService;

    /**
     * GET /api/posts/{postId}/comments
     */
    @GetMapping("/api/posts/{postId}/comments")
    public ResponseEntity<List<CommentDTO>> getComments(@PathVariable UUID postId) {
        List<CommentDTO> comments = commentService.getThreadedComments(postId);
        return ResponseEntity.ok(comments);
    }

    /**
     * POST /api/posts/{postId}/comments
     */
    @PostMapping("/api/posts/{postId}/comments")
    public ResponseEntity<CommentDTO> createComment(
        @AuthenticationPrincipal User user,
        @PathVariable UUID postId,
        @Valid @RequestBody CreateCommentRequest request
    ) {
        CommentDTO comment = commentService.createComment(user, postId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(comment);
    }

    /**
     * POST /api/comments/{id}/vote
     */
    @PostMapping("/api/comments/{id}/vote")
    public ResponseEntity<Map<String, String>> voteOnComment(
        @AuthenticationPrincipal User user,
        @PathVariable UUID id,
        @Valid @RequestBody VoteRequest request
    ) {
        String result = voteService.vote(user, id, TargetType.COMMENT, request.voteType());
        return ResponseEntity.ok(Map.of("status", result));
    }
}
