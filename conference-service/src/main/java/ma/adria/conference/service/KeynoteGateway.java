package ma.adria.conference.service;

import feign.FeignException;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import ma.adria.conference.client.KeynoteClient;
import ma.adria.conference.dto.KeynoteDto;
import ma.adria.conference.exception.KeynoteNotFoundException;
import ma.adria.conference.exception.KeynoteServiceUnavailableException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

/**
 * Encapsule l'appel OpenFeign vers keynote-service avec un circuit breaker
 * Resilience4J nomme "keynoteClient".
 */
@Service
public class KeynoteGateway {

    private static final Logger log = LoggerFactory.getLogger(KeynoteGateway.class);

    private final KeynoteClient keynoteClient;

    public KeynoteGateway(KeynoteClient keynoteClient) {
        this.keynoteClient = keynoteClient;
    }

    @CircuitBreaker(name = "keynoteClient", fallbackMethod = "fallback")
    public KeynoteDto fetch(Long keynoteId) {
        try {
            return keynoteClient.findById(keynoteId);
        } catch (FeignException.NotFound ex) {
            throw new KeynoteNotFoundException(keynoteId);
        }
    }

    /**
     * Fallback explicite : on ne fabrique jamais un faux keynote.
     * Une indisponibilite reelle se traduit par une erreur 503 claire.
     */
    public KeynoteDto fallback(Long keynoteId, Throwable cause) {
        if (cause instanceof KeynoteNotFoundException notFound) {
            throw notFound;
        }
        log.warn("Circuit breaker keynoteClient declenche pour l'id {} : {}", keynoteId, cause.getMessage());
        throw new KeynoteServiceUnavailableException(cause);
    }

    /** Utilise pour l'enrichissement en lecture : null si indisponible, sans masquer l'erreur d'ecriture. */
    public KeynoteDto tryFetch(Long keynoteId) {
        try {
            return fetch(keynoteId);
        } catch (KeynoteServiceUnavailableException | KeynoteNotFoundException ex) {
            log.debug("Keynote {} non recupere : {}", keynoteId, ex.getMessage());
            return null;
        }
    }
}
