package ma.adria.conference.exception;

public class ReviewNotFoundException extends RuntimeException {
    public ReviewNotFoundException(Long id) {
        super("Review introuvable avec l'id " + id);
    }
}
