package com.engiunity.common.resolvers;

import com.engiunity.common.annotations.CurrentUser;
import com.engiunity.exceptions.ErrorCode;
import com.engiunity.exceptions.UnauthorizedException;
import com.engiunity.modules.user.entities.User;
import com.engiunity.modules.user.repositories.UserRepository;
import lombok.AllArgsConstructor;
import org.springframework.core.MethodParameter;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.support.WebDataBinderFactory;
import org.springframework.web.context.request.NativeWebRequest;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.method.support.ModelAndViewContainer;

/**
 * CurrentUserArgumentResolver automatically resolves the @CurrentUser
 * annotation
 * in Controller method parameters. It fetches the full User entity from the
 * database based on the security context's principal (the user's ID).
 */
@Component
@AllArgsConstructor
public class CurrentUserArgumentResolver implements HandlerMethodArgumentResolver {

    private final UserRepository userRepository;

    /**
     * Determines if the resolver supports a given method parameter.
     * Matches if the parameter has @CurrentUser and is of type User.
     */
    @Override
    public boolean supportsParameter(MethodParameter parameter) {
        return parameter.hasParameterAnnotation(CurrentUser.class) &&
                parameter.getParameterType().equals(User.class);
    }

    /**
     * Resolves the argument by extracting the user ID from the authentication
     * token and querying the database for the corresponding User record.
     */
    @Override
    public Object resolveArgument(MethodParameter parameter, ModelAndViewContainer mavContainer,
            NativeWebRequest webRequest, WebDataBinderFactory binderFactory) {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            throw new UnauthorizedException(ErrorCode.UNAUTHORIZED);
        }

        Long userId = (Long) auth.getPrincipal();
        return userRepository.findById(userId)
                .orElseThrow(() -> new UnauthorizedException(ErrorCode.UNAUTHORIZED));
    }
}
