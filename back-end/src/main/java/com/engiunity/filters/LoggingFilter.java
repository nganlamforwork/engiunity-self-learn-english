package com.engiunity.filters;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.ContentCachingRequestWrapper;
import org.springframework.web.util.ContentCachingResponseWrapper;

import java.io.IOException;
import java.util.Set;

/**
 * Logs all inbound API requests with method, URI, status, and duration.
 *
 * <p>Request/response bodies are logged at DEBUG level only. Paths that may
 * carry credentials (login, password reset) are never body-logged to prevent
 * plaintext secrets appearing in log streams.</p>
 */
@Slf4j
@Component
public class LoggingFilter extends OncePerRequestFilter {

    private static final Set<String> SENSITIVE_PATHS = Set.of(
            "/auth/login",
            "/auth/refresh",
            "/auth/forgot-password",
            "/auth/reset-password",
            "/users",
            "/api/ai/keys"
    );

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        ContentCachingRequestWrapper requestWrapper = new ContentCachingRequestWrapper(request);
        ContentCachingResponseWrapper responseWrapper = new ContentCachingResponseWrapper(response);

        long startTime = System.currentTimeMillis();
        try {
            filterChain.doFilter(requestWrapper, responseWrapper);
        } finally {
            long duration = System.currentTimeMillis() - startTime;
            String uri = request.getRequestURI();

            log.info("{} {} → {} ({}ms)", request.getMethod(), uri, response.getStatus(), duration);

            if (log.isDebugEnabled() && !isSensitivePath(uri)) {
                String reqBody = getBody(requestWrapper.getContentAsByteArray(), request.getCharacterEncoding());
                String resBody = getBody(responseWrapper.getContentAsByteArray(), response.getCharacterEncoding());
                if (!reqBody.isEmpty()) log.debug("Request body:  {}", reqBody);
                if (!resBody.isEmpty()) log.debug("Response body: {}", resBody);
            }

            responseWrapper.copyBodyToResponse();
        }
    }

    private boolean isSensitivePath(String uri) {
        return SENSITIVE_PATHS.stream().anyMatch(uri::contains);
    }

    private String getBody(byte[] content, String encoding) {
        if (content == null || content.length == 0) return "";
        try {
            return new String(content, encoding != null ? encoding : "UTF-8");
        } catch (java.io.UnsupportedEncodingException e) {
            return "[Unsupported Encoding]";
        }
    }
}
