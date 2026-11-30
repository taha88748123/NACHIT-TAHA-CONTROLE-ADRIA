package ma.adria.conference.service;

import ma.adria.conference.dto.ConferenceRequest;
import ma.adria.conference.dto.ConferenceResponse;
import ma.adria.conference.dto.KeynoteDto;
import ma.adria.conference.dto.ReviewRequest;
import ma.adria.conference.dto.ReviewResponse;
import ma.adria.conference.entity.Conference;
import ma.adria.conference.entity.Review;
import ma.adria.conference.exception.ResourceNotFoundException;
import ma.adria.conference.exception.ReviewNotFoundException;
import ma.adria.conference.mapper.ConferenceMapper;
import ma.adria.conference.repository.ConferenceRepository;
import ma.adria.conference.repository.ReviewRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional(readOnly = true)
public class ConferenceService {

    private final ConferenceRepository conferenceRepository;
    private final ReviewRepository reviewRepository;
    private final ConferenceMapper mapper;
    private final KeynoteGateway keynoteGateway;

    public ConferenceService(ConferenceRepository conferenceRepository,
                             ReviewRepository reviewRepository,
                             ConferenceMapper mapper,
                             KeynoteGateway keynoteGateway) {
        this.conferenceRepository = conferenceRepository;
        this.reviewRepository = reviewRepository;
        this.mapper = mapper;
        this.keynoteGateway = keynoteGateway;
    }

    public List<ConferenceResponse> findAll() {
        Map<Long, KeynoteDto> cache = new HashMap<>();
        return conferenceRepository.findAll().stream()
                .map(conference -> {
                    KeynoteDto keynote = cache.computeIfAbsent(
                            conference.getKeynoteId(), keynoteGateway::tryFetch);
                    return mapper.toResponse(conference, keynote);
                })
                .toList();
    }

    public ConferenceResponse findById(Long id) {
        Conference conference = getEntity(id);
        KeynoteDto keynote = keynoteGateway.tryFetch(conference.getKeynoteId());
        return mapper.toResponse(conference, keynote);
    }

    public Conference getEntity(Long id) {
        return conferenceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Conference introuvable avec l'id " + id));
    }

    @Transactional
    public ConferenceResponse create(ConferenceRequest request) {
        KeynoteDto keynote = keynoteGateway.fetch(request.keynoteId());
        Conference saved = conferenceRepository.save(mapper.toEntity(request));
        return mapper.toResponse(saved, keynote);
    }

    @Transactional
    public ConferenceResponse update(Long id, ConferenceRequest request) {
        Conference conference = getEntity(id);
        KeynoteDto keynote = keynoteGateway.fetch(request.keynoteId());
        mapper.updateEntity(conference, request);
        return mapper.toResponse(conferenceRepository.save(conference), keynote);
    }

    @Transactional
    public void delete(Long id) {
        Conference conference = getEntity(id);
        conferenceRepository.delete(conference);
    }

    public List<ReviewResponse> findReviews(Long conferenceId) {
        getEntity(conferenceId);
        return reviewRepository.findByConferenceIdOrderByDateAscIdAsc(conferenceId)
                .stream().map(mapper::toResponse).toList();
    }

    @Transactional
    public ReviewResponse addReview(Long conferenceId, ReviewRequest request) {
        Conference conference = getEntity(conferenceId);
        Review review = mapper.toEntity(request, conference);
        // Persister la review avant de l'ajouter a la collection cascade : evite
        // l'erreur Hibernate "references an unsaved transient instance" lors du flush.
        Review saved = reviewRepository.save(review);
        conference.getReviews().add(saved);
        conference.setScore(ScoreCalculator.calculate(conference.getReviews()));
        conferenceRepository.save(conference);
        return mapper.toResponse(saved);
    }

    @Transactional
    public void deleteReview(Long conferenceId, Long reviewId) {
        Conference conference = getEntity(conferenceId);
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ReviewNotFoundException(reviewId));
        if (!review.getConference().getId().equals(conferenceId)) {
            throw new ReviewNotFoundException(reviewId);
        }
        conference.getReviews().remove(review);
        conference.setScore(ScoreCalculator.calculate(conference.getReviews()));
        conferenceRepository.save(conference);
    }
}
