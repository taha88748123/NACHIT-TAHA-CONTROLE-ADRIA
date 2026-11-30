package ma.adria.keynote.repository;

import ma.adria.keynote.entity.Keynote;
import org.springframework.data.jpa.repository.JpaRepository;

public interface KeynoteRepository extends JpaRepository<Keynote, Long> {
}
