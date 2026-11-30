package ma.adria.conference.mapper;

import ma.adria.conference.dto.ConferenceRequest;
import ma.adria.conference.dto.ConferenceResponse;
import ma.adria.conference.dto.KeynoteDto;
import ma.adria.conference.dto.ReviewRequest;
import ma.adria.conference.dto.ReviewResponse;
import ma.adria.conference.entity.Conference;
import ma.adria.conference.entity.Review;
import org.springframework.stereotype.Component;

@Component
public class ConferenceMapper {

    public Conference toEntity(ConferenceRequest request) {
        Conference conference = new Conference();
        updateEntity(conference, request);
        return conference;
    }

    public void updateEntity(Conference conference, ConferenceRequest request) {
        conference.setTitre(request.titre().trim());
        conference.setType(request.type());
        conference.setDate(request.date());
        conference.setDuree(request.duree());
        conference.setNombreInscrits(request.nombreInscrits());
        conference.setKeynoteId(request.keynoteId());
    }

    public ConferenceResponse toResponse(Conference conference, KeynoteDto keynote) {
        return new ConferenceResponse(
                conference.getId(),
                conference.getTitre(),
                conference.getType().name(),
                conference.getDate(),
                conference.getDuree(),
                conference.getNombreInscrits(),
                conference.getScore(),
                conference.getReviews().size(),
                conference.getKeynoteId(),
                keynote,
                keynote != null);
    }

    public Review toEntity(ReviewRequest request, Conference conference) {
        Review review = new Review();
        review.setDate(request.date());
        review.setTexte(request.texte().trim());
        review.setNote(request.note());
        review.setConference(conference);
        return review;
    }

    public ReviewResponse toResponse(Review review) {
        return new ReviewResponse(
                review.getId(),
                review.getDate(),
                review.getTexte(),
                review.getNote(),
                review.getConference().getId());
    }
}
