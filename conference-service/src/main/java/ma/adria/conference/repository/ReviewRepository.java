package ma.adria.conference.repository;

import ma.adria.conference.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByConferenceIdOrderByDateAscIdAsc(Long conferenceId);
}
