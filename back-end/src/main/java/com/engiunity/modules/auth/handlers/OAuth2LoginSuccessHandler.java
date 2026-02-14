package com.engiunity.modules.auth.handlers;

import com.engiunity.modules.auth.jwt.JwtConfig;
import com.engiunity.modules.auth.jwt.JwtService;
import com.engiunity.modules.user.entities.AuthProvider;
import com.engiunity.modules.user.entities.Profile;
import com.engiunity.modules.user.entities.Role;
import com.engiunity.modules.user.entities.User;
import com.engiunity.modules.user.repositories.UserRepository;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class OAuth2LoginSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final JwtConfig jwtConfig;

    @Value("${frontend.url}")
    private String frontendUrl;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException, ServletException {

        OAuth2User oauth2User = (OAuth2User) authentication.getPrincipal();
        String email = oauth2User.getAttribute("email");
        String name = oauth2User.getAttribute("name");
        String picture = oauth2User.getAttribute("picture");

        User user = userRepository.findByEmail(email)
                .map(existingUser -> {
                    // Link to Google and update basic info
                    existingUser.setProvider(AuthProvider.GOOGLE);
                    if (existingUser.getName() == null || existingUser.getName().isEmpty()) {
                        existingUser.setName(name);
                    }
                    if (existingUser.getProfile() != null && 
                        (existingUser.getProfile().getAvatarUrl() == null || existingUser.getProfile().getAvatarUrl().isEmpty())) {
                        existingUser.getProfile().setAvatarUrl(picture);
                    }
                    return userRepository.save(existingUser);
                })
                .orElseGet(() -> {
                    User newUser = User.builder()
                            .email(email)
                            .name(name)
                            .role(Role.USER)
                            .provider(AuthProvider.GOOGLE)
                            .build();
                    
                    Profile profile = Profile.builder()
                            .avatarUrl(picture)
                            .user(newUser)
                            .build();
                    
                    newUser.setProfile(profile);
                    return userRepository.save(newUser);
                });

        var accessToken = jwtService.generateAccessToken(user);
        var refreshToken = jwtService.generateRefreshToken(user);

        // Set refresh token in HttpOnly cookie
        var cookie = new Cookie("refreshToken", refreshToken.toString());
        cookie.setHttpOnly(true);
        cookie.setPath("/auth/refresh");
        cookie.setMaxAge((int) (jwtConfig.getRefreshTokenExpiration() / 1000));
        cookie.setSecure(jwtConfig.isCookieSecure());
        response.addCookie(cookie);

        String targetUrl = UriComponentsBuilder.fromUriString(frontendUrl + "/oauth/callback")
                .queryParam("token", accessToken.toString())
                .build().toUriString();

        getRedirectStrategy().sendRedirect(request, response, targetUrl);
    }
}
