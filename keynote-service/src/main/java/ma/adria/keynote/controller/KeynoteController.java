package ma.adria.keynote.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import ma.adria.keynote.dto.KeynoteRequest;
import ma.adria.keynote.dto.KeynoteResponse;
import ma.adria.keynote.service.KeynoteService;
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
@RequestMapping("/api/keynotes")
@Tag(name = "Keynotes", description = "Gestion des keynotes qui assurent les conferences")
public class KeynoteController {

    private final KeynoteService service;

    public KeynoteController(KeynoteService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Lister tous les keynotes")
    public List<KeynoteResponse> findAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consulter un keynote par son id")
    public KeynoteResponse findById(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    @Operation(summary = "Creer un keynote", description = "Retourne 201 et l'en-tete Location")
    public ResponseEntity<KeynoteResponse> create(@Valid @RequestBody KeynoteRequest request) {
        KeynoteResponse created = service.create(request);
        return ResponseEntity.created(URI.create("/api/keynotes/" + created.id())).body(created);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Modifier un keynote")
    public KeynoteResponse update(@PathVariable Long id, @Valid @RequestBody KeynoteRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer un keynote")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
