package com.engiunity.common.aspects;

import com.engiunity.common.annotations.RequireRole;
import com.engiunity.common.dto.ApiError;
import com.engiunity.exceptions.ErrorCode;
import com.engiunity.modules.user.entities.Role;
import lombok.AllArgsConstructor;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.reflect.MethodSignature;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.lang.reflect.Method;
import java.util.Arrays;

/**
 * SecurityAspect implements Role-Based Access Control (RBAC) using AspectJ.
 * it intercepts methods or classes annotated with @RequireRole and verifies
 * if the authenticated user has the necessary privileges.
 */
@Aspect
@Component
@AllArgsConstructor
public class SecurityAspect {

    /**
     * Intercepts calls to methods/classes with @RequireRole and checks the user's
     * role.
     * 1. Extracts the required roles from the annotation.
     * 2. Checks if the user is authenticated.
     * 3. Verifies if any of the required roles match the user's assigned role.
     */
    @Around("@within(com.engiunity.common.annotations.RequireRole) || @annotation(com.engiunity.common.annotations.RequireRole)")
    public Object checkRole(ProceedingJoinPoint joinPoint) throws Throwable {
        MethodSignature signature = (MethodSignature) joinPoint.getSignature();
        Method method = signature.getMethod();

        // 1. Try to get annotation from method
        RequireRole requireRole = method.getAnnotation(RequireRole.class);

        // 2. If not on method, try to get from class
        if (requireRole == null) {
            requireRole = joinPoint.getTarget().getClass().getAnnotation(RequireRole.class);
        }

        // If for some reason we still don't have it (shouldn't happen with the
        // pointcut), proceed
        if (requireRole == null) {
            return joinPoint.proceed();
        }

        var auth = SecurityContextHolder.getContext().getAuthentication();
        Role[] requiredRoles = requireRole.value();

        // If empty, public access
        if (requiredRoles.length == 0) {
            return joinPoint.proceed();
        }

        // Check authentication
        if (auth == null || !auth.isAuthenticated() || auth.getPrincipal().equals("anonymousUser")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiError.of(ErrorCode.UNAUTHORIZED.getMessage(), ErrorCode.UNAUTHORIZED.getCode()));
        }

        String userRoleStr = auth.getAuthorities().stream()
                .findFirst()
                .map(a -> a.getAuthority().replace("ROLE_", ""))
                .orElse("");

        boolean hasRole = Arrays.stream(requiredRoles)
                .anyMatch(role -> role.name().equals(userRoleStr));

        if (!hasRole) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiError.of(ErrorCode.FORBIDDEN.getMessage(), ErrorCode.FORBIDDEN.getCode()));
        }

        return joinPoint.proceed();
    }
}
