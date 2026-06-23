package com.orbit.service;

import com.orbit.exception.ResourceNotFoundException;
import com.orbit.model.dto.CommentDTO;
import com.orbit.model.dto.CreateCommentRequest;
import com.orbit.model.entity.Comment;
import com.orbit.model.entity.Post;
import com.orbit.model.entity.User;
import com.orbit.repository.CommentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class CommentService {

    private final CommentRepository commentRepository;
    private final PostService postService;

    /**
     * Create a comment on a post.
     */
    @Transactional
    public CommentDTO createComment(User user, UUID postId, CreateCommentRequest request) {
        Post post = postService.getPostEntity(postId);

        int depth = 0;
        Comment parentComment = null;

        if (request.parentCommentId() != null) {
            parentComment = commentRepository.findById(request.parentCommentId())
                .orElseThrow(() -> new ResourceNotFoundException("Comment", "id", request.parentCommentId()));

            // Ensure parent comment belongs to the same post
            if (!parentComment.getPost().getId().equals(postId)) {
                throw new IllegalArgumentException("Parent comment does not belong to this post");
            }
            depth = parentComment.getDepth() + 1;
        }

        Comment comment = Comment.builder()
            .post(post)
            .user(user)
            .parentComment(parentComment)
            .content(request.content())
            .userAlias(user.getAlias())
            .depth(depth)
            .build();

        Comment saved = commentRepository.save(comment);
        log.info("Comment created: id={}, post={}, user={}, depth={}",
            saved.getId(), postId, user.getAlias(), depth);

        return toDTO(saved);
    }

    /**
     * Get threaded comments for a post.
     * Fetches all comments flat, then builds a tree structure.
     */
    public List<CommentDTO> getThreadedComments(UUID postId) {
        List<Comment> allComments = commentRepository.findByPostIdOrderByCreatedAtAsc(postId);

        // Build tree: group by parent ID
        Map<UUID, List<CommentDTO>> childrenMap = new LinkedHashMap<>();
        List<CommentDTO> rootComments = new ArrayList<>();

        // First pass: convert all to DTOs
        Map<UUID, CommentDTO> dtoMap = new LinkedHashMap<>();
        for (Comment c : allComments) {
            CommentDTO dto = toDTO(c);
            dtoMap.put(c.getId(), dto);
        }

        // Second pass: build tree
        for (Comment c : allComments) {
            CommentDTO dto = dtoMap.get(c.getId());
            if (c.getParentComment() == null) {
                rootComments.add(dto);
            } else {
                childrenMap
                    .computeIfAbsent(c.getParentComment().getId(), k -> new ArrayList<>())
                    .add(dto);
            }
        }

        // Third pass: attach children recursively
        return rootComments.stream()
            .map(root -> attachReplies(root, childrenMap))
            .toList();
    }

    private CommentDTO attachReplies(CommentDTO parent, Map<UUID, List<CommentDTO>> childrenMap) {
        List<CommentDTO> replies = childrenMap.getOrDefault(parent.id(), List.of());
        List<CommentDTO> nestedReplies = replies.stream()
            .map(child -> attachReplies(child, childrenMap))
            .toList();
        return new CommentDTO(
            parent.id(), parent.postId(), parent.content(), parent.userAlias(),
            parent.upvotes(), parent.depth(), parent.createdAt(),
            parent.parentCommentId(), nestedReplies
        );
    }

    private CommentDTO toDTO(Comment comment) {
        return new CommentDTO(
            comment.getId(),
            comment.getPost().getId(),
            comment.getContent(),
            comment.getUserAlias(),
            comment.getUpvotes(),
            comment.getDepth(),
            comment.getCreatedAt(),
            comment.getParentComment() != null ? comment.getParentComment().getId() : null,
            List.of() // replies filled by tree builder
        );
    }
}
