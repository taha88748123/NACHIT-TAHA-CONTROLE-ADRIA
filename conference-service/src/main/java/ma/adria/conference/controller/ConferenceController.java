package ma.adria.conference.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import ma.adria.conference.dto.ConferenceRequest;
import ma.adria.conference.dto.ConferenceResponse;
import ma.adria.conference.dto.ReviewRequest;
import ma.adria.conference.dto.ReviewResponse;
import ma.adria.conference.service.ConferenceService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/conferences")
@Tag(name = "Conferences", description = "Gestion des conferences et de leurs reviews")
public class ConferenceController {

    private final ConferenceService service;

    public ConferenceController(ConferenceService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Lister les conferences avec leur score")
    public List<ConferenceResponse> findAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consulter une conference et les informations de son keynote")
    public ConferenceResponse findById(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    @Operation(summary = "Creer une conference associee a un keynote existant")
    public ResponseEntity<ConferenceResponse> create(@Valid @RequestBody ConferenceRequest request) {
        ConferenceResponse created = service.create(request);
        return ResponseEntity.created(URI.create("/api/conferences/" + created.id())).body(created);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Modifier une conference")
    public ConferenceResponse update(@PathVariable Long id, @Valid @RequestBody ConferenceRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer une conference et ses reviews")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/reviews")
    @Operation(summary = "Lister les reviews d'une conference")
    public List<ReviewResponse> findReviews(@PathVariable Long id) {
        return service.findReviews(id);
    }

    @PostMapping("/{id}/reviews")
    @Operation(summary = "Ajouter une review (note entre 1 et 5) et recalculer le score")
    public ResponseEntity<ReviewResponse> addReview(@PathVariable Long id,
                                                    @Valid @RequestBody ReviewRequest request) {
        ReviewResponse created = service.addReview(id, request);
        return ResponseEntity.created(URI.create("/api/conferences/" + id + "/reviews/" + created.id()))
                .body(created);
    }

    @DeleteMapping("/{id}/reviews/{reviewId}")
    @Operation(summary = "Supprimer une review et recalculer le score")
    public ResponseEntity<Void> deleteReview(@PathVariable Long id, @PathVariable Long reviewId) {
        service.deleteReview(id, reviewId);
        return ResponseEntity.noContent().build();
    }
}
