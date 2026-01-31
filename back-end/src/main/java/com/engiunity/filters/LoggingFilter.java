/**
 * Author: lamlevungan
 * Date: 22/04/2025
 **/
package com.engiunity.filters;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.ContentCachingRequestWrapper;
import org.springframework.web.util.ContentCachingResponseWrapper;

import java.io.IOException;

@Component
@lombok.extern.slf4j.Slf4j
public class LoggingFilter extends OncePerRequestFilter {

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

            String requestBody = getBody(requestWrapper.getContentAsByteArray(), request.getCharacterEncoding());
            String responseBody = getBody(responseWrapper.getContentAsByteArray(), response.getCharacterEncoding());

            // Only log simple logs if body is empty to reduce noise
            if (requestBody.isEmpty() && responseBody.isEmpty()) {
                log.info("API: {} {} | Status: {} | Time: {}ms", request.getMethod(), request.getRequestURI(),
                        response.getStatus(), duration);
            } else {
                log.info("----------------------------------------------------------------");
                log.info("API REQUEST: {} {}", request.getMethod(), request.getRequestURI());
                if (!requestBody.isEmpty())
                    log.info("Request Body: {}", requestBody);
                log.info("API RESPONSE: Status {}", response.getStatus());
                if (!responseBody.isEmpty())
                    log.info("Response Body: {}", responseBody);
                log.info("Time Taken: {}ms", duration);
                log.info("----------------------------------------------------------------");
            }

            responseWrapper.copyBodyToResponse();
        }
    }

    private String getBody(byte[] content, String encoding) {
        if (content == null || content.length == 0) {
            return "";
        }
        try {
            return new String(content, encoding != null ? encoding : "UTF-8");
        } catch (java.io.UnsupportedEncodingException e) {
            return "[Unsupported Encoding]";
        }
    }
}
