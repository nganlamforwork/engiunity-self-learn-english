/**
 * Author: lamlevungan
 * Date: 24/04/2025
 **/
package com.engiunity.config;

import com.engiunity.common.resolvers.CurrentUserArgumentResolver;
import lombok.AllArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.List;

/**
 * WebConfig provides customized MVC configurations, including CORS settings
 * and custom argument resolvers for Controller methods.
 */
@Configuration
@AllArgsConstructor
public class WebConfig implements WebMvcConfigurer {
    private final CurrentUserArgumentResolver currentUserArgumentResolver;

    /**
     * Configures Cross-Origin Resource Sharing (CORS) to allow requests
     * from the frontend development server.
     */
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOrigins("http://localhost:3000")
                .allowedMethods("*")
                .allowedHeaders("*")
                .allowCredentials(true);
    }

    /**
     * Registers the CurrentUserArgumentResolver to allow injecting the
     * currently authenticated User directly into Controller methods
     * using @CurrentUser.
     */
    @Override
    public void addArgumentResolvers(List<HandlerMethodArgumentResolver> resolvers) {
        resolvers.add(currentUserArgumentResolver);
    }
}
