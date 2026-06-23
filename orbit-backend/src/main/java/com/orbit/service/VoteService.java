package com.orbit.service;

import com.orbit.model.entity.User;
import com.orbit.model.entity.Vote;
import com.orbit.model.enums.TargetType;
import com.orbit.model.enums.VoteType;
import com.orbit.repository.VoteRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class VoteService {

    private final VoteRepository voteRepository;

    /**
     * Cast a vote on a target (post or comment).
     *
     * Behavior:
     * - No existing vote → create new vote
     * - Same vote type exists → remove vote (toggle off)
     * - Different vote type exists → update to new type (switch)
     *
     * Vote counts are auto-updated by database triggers.
     *
     * @return the resulting vote state: "UPVOTED", "DOWNVOTED", or "REMOVED"
     */
    @Transactional
    public String vote(User user, UUID targetId, TargetType targetType, VoteType voteType) {
        Optional<Vote> existingVote = voteRepository
            .findByUserIdAndTargetIdAndTargetType(user.getId(), targetId, targetType);

        if (existingVote.isPresent()) {
            Vote vote = existingVote.get();

            if (vote.getVoteType() == voteType) {
                // Same vote type — toggle off (remove vote)
                voteRepository.delete(vote);
                log.debug("Vote removed: user={}, target={}, type={}", user.getId(), targetId, voteType);
                return "REMOVED";
            } else {
                // Different vote type — switch
                vote.setVoteType(voteType);
                voteRepository.save(vote);
                log.debug("Vote switched: user={}, target={}, type={}", user.getId(), targetId, voteType);
                return voteType == VoteType.UP ? "UPVOTED" : "DOWNVOTED";
            }
        }

        // New vote
        Vote newVote = Vote.builder()
            .user(user)
            .targetId(targetId)
            .targetType(targetType)
            .voteType(voteType)
            .build();
        voteRepository.save(newVote);
        log.debug("New vote: user={}, target={}, type={}", user.getId(), targetId, voteType);
        return voteType == VoteType.UP ? "UPVOTED" : "DOWNVOTED";
    }

    /**
     * Check the user's current vote on a target.
     */
    public Optional<VoteType> getUserVote(UUID userId, UUID targetId, TargetType targetType) {
        return voteRepository
            .findByUserIdAndTargetIdAndTargetType(userId, targetId, targetType)
            .map(Vote::getVoteType);
    }
}
