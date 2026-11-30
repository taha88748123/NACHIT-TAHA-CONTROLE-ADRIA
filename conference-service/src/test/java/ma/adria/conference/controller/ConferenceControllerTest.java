package ma.adria.conference.controller;

import ma.adria.conference.dto.ConferenceResponse;
import ma.adria.conference.dto.ReviewRequest;
import ma.adria.conference.dto.ReviewResponse;
import ma.adria.conference.exception.ResourceNotFoundException;
import ma.adria.conference.service.ConferenceService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ConferenceController.class)
class ConferenceControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ConferenceService service;

    @Test
    void shouldListConferencesWithScores() throws Exception {
        ConferenceResponse response = new ConferenceResponse(
                1L, "Architecture", "ACADEMIQUE", LocalDate.of(2026, 12, 15), 90, 150,
                new BigDecimal("4.67"), 3, 1L, null, false);
        when(service.findAll()).thenReturn(List.of(response));

        mockMvc.perform(get("/api/conferences"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].titre").value("Architecture"))
                .andExpect(jsonPath("$[0].score").value(4.67))
                .andExpect(jsonPath("$[0].nombreReviews").value(3));
    }

    @Test
    void shouldReturn404WhenConferenceDoesNotExist() throws Exception {
        when(service.findById(42L)).thenThrow(new ResourceNotFoundException("Conference introuvable avec l'id 42"));

        mockMvc.perform(get("/api/conferences/42"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Conference introuvable avec l'id 42"));
    }

    @Test
    void shouldAddValidReview() throws Exception {
        when(service.addReview(eq(1L), any(ReviewRequest.class))).thenReturn(
                new ReviewResponse(9L, LocalDate.of(2026, 12, 20), "Tres bien", 5, 1L));

        mockMvc.perform(post("/api/conferences/1/reviews")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"date":"2026-12-20","texte":"Tres bien","note":5}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(9))
                .andExpect(jsonPath("$.note").value(5));
    }

    @Test
    void shouldRejectReviewNoteOutside1To5() throws Exception {
        mockMvc.perform(post("/api/conferences/1/reviews")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"date":"2026-12-20","texte":"Note invalide","note":6}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details.note").value("La note doit etre comprise entre 1 et 5"));
    }

    @Test
    void shouldRejectUnknownConferenceType() throws Exception {
        mockMvc.perform(post("/api/conferences")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"titre":"Test","type":"AUTRE","date":"2026-12-20","duree":60,"nombreInscrits":10,"keynoteId":1}
                                """))
                .andExpect(status().isBadRequest());
    }
}
