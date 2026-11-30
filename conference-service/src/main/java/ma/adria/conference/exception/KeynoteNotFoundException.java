package ma.adria.conference.exception;

public class KeynoteNotFoundException extends RuntimeException {
    public KeynoteNotFoundException(Long id) {
        super("Aucun keynote ne correspond a l'id " + id);
    }
}
