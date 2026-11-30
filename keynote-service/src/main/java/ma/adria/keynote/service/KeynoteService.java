package ma.adria.keynote.service;

import ma.adria.keynote.dto.KeynoteRequest;
import ma.adria.keynote.dto.KeynoteResponse;
import ma.adria.keynote.entity.Keynote;
import ma.adria.keynote.exception.ResourceNotFoundException;
import ma.adria.keynote.mapper.KeynoteMapper;
import ma.adria.keynote.repository.KeynoteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class KeynoteService {

    private final KeynoteRepository repository;
    private final KeynoteMapper mapper;

    public KeynoteService(KeynoteRepository repository, KeynoteMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }

    public List<KeynoteResponse> findAll() {
        return repository.findAll().stream().map(mapper::toResponse).toList();
    }

    public KeynoteResponse findById(Long id) {
        return mapper.toResponse(getEntity(id));
    }

    public Keynote getEntity(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Keynote introuvable avec l'id " + id));
    }

    @Transactional
    public KeynoteResponse create(KeynoteRequest request) {
        Keynote saved = repository.save(mapper.toEntity(request));
        return mapper.toResponse(saved);
    }

    @Transactional
    public KeynoteResponse update(Long id, KeynoteRequest request) {
        Keynote existing = getEntity(id);
        mapper.updateEntity(existing, request);
        return mapper.toResponse(repository.save(existing));
    }

    @Transactional
    public void delete(Long id) {
        Keynote existing = getEntity(id);
        repository.delete(existing);
    }
}
