package ma.adria.keynote.controller;

import ma.adria.keynote.dto.KeynoteRequest;
import ma.adria.keynote.dto.KeynoteResponse;
import ma.adria.keynote.exception.ResourceNotFoundException;
import ma.adria.keynote.service.KeynoteService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(KeynoteController.class)
class KeynoteControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private KeynoteService service;

    @Test
    void shouldListKeynotes() throws Exception {
        when(service.findAll()).thenReturn(List.of(
                new KeynoteResponse(1L, "YOUSSFI", "Mohamed", "m@example.com", "Professeur")));

        mockMvc.perform(get("/api/keynotes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].nom").value("YOUSSFI"))
                .andExpect(jsonPath("$[0].email").value("m@example.com"));
    }

    @Test
    void shouldReturn404WhenKeynoteDoesNotExist() throws Exception {
        when(service.findById(99L)).thenThrow(new ResourceNotFoundException("Keynote introuvable avec l'id 99"));

        mockMvc.perform(get("/api/keynotes/99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("Keynote introuvable avec l'id 99"));
    }

    @Test
    void shouldCreateKeynoteAndReturn201WithLocation() throws Exception {
        when(service.create(any(KeynoteRequest.class))).thenReturn(
                new KeynoteResponse(5L, "ALAMI", "Sara", "sara@example.com", "Ingenieure"));

        mockMvc.perform(post("/api/keynotes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nom":"ALAMI","prenom":"Sara","email":"sara@example.com","fonction":"Ingenieure"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "/api/keynotes/5"))
                .andExpect(jsonPath("$.id").value(5));
    }

    @Test
    void shouldRejectInvalidEmailWith400() throws Exception {
        mockMvc.perform(post("/api/keynotes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nom":"ALAMI","prenom":"Sara","email":"pas-un-email","fonction":"Ingenieure"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details.email").value("Format d'email invalide"));
    }

    @Test
    void shouldDeleteKeynoteAndReturn204() throws Exception {
        doNothing().when(service).delete(eq(1L));

        mockMvc.perform(delete("/api/keynotes/1"))
                .andExpect(status().isNoContent());
    }
}
