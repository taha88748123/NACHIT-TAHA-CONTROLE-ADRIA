package ma.adria.keynote.mapper;

import ma.adria.keynote.dto.KeynoteRequest;
import ma.adria.keynote.dto.KeynoteResponse;
import ma.adria.keynote.entity.Keynote;
import org.springframework.stereotype.Component;

@Component
public class KeynoteMapper {

    public Keynote toEntity(KeynoteRequest request) {
        return new Keynote(
                request.nom().trim(),
                request.prenom().trim(),
                request.email().trim(),
                request.fonction().trim());
    }

    public void updateEntity(Keynote keynote, KeynoteRequest request) {
        keynote.setNom(request.nom().trim());
        keynote.setPrenom(request.prenom().trim());
        keynote.setEmail(request.email().trim());
        keynote.setFonction(request.fonction().trim());
    }

    public KeynoteResponse toResponse(Keynote keynote) {
        return new KeynoteResponse(
                keynote.getId(),
                keynote.getNom(),
                keynote.getPrenom(),
                keynote.getEmail(),
                keynote.getFonction());
    }
}
