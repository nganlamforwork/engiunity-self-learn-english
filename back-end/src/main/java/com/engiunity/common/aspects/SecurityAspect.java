package com.engiunity.common.aspects;

import com.engiunity.common.annotations.RequireRole;
import com.engiunity.exceptions.ErrorCode;
import com.engiunity.exceptions.ForbiddenException;
import com.engiunity.exceptions.UnauthorizedException;
import com.engiunity.modules.user.entities.Role;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.reflect.MethodSignature;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.lang.reflect.Method;
import java.util.Arrays;

/**
 * SecurityAspect implements Role-Based Access Control (RBAC) using AspectJ.
 * Intercepts methods/classes annotated with {@link RequireRole} and verifies
 * that the authenticated user holds at least one of the required roles.
 *
 * <p>Throws domain exceptions on failure so that {@link com.engiunity.exceptions.GlobalExceptionHandler}
 * can produce consistent HTTP responses — AOP advisors must never return {@code ResponseEntity}
 * directly, as that leaks HTTP concerns into the cross-cutting layer.</p>
 */
@Aspect
@Component
public class SecurityAspect {

    @Around("@within(com.engiunity.common.annotations.RequireRole) || @annotation(com.engiunity.common.annotations.RequireRole)")
    public Object checkRole(ProceedingJoinPoint joinPoint) throws Throwable {
        MethodSignature signature = (MethodSignature) joinPoint.getSignature();
        Method method = signature.getMethod();

        // Method-level annotation takes precedence over class-level
        RequireRole requireRole = method.getAnnotation(RequireRole.class);
        if (requireRole == null) {
            requireRole = joinPoint.getTarget().getClass().getAnnotation(RequireRole.class);
        }
        if (requireRole == null) {
            return joinPoint.proceed();
        }

        Role[] requiredRoles = requireRole.value();
        if (requiredRoles.length == 0) {
            // Empty @RequireRole means "no role restriction — public endpoint"
            return joinPoint.proceed();
        }

        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            throw new UnauthorizedException(ErrorCode.UNAUTHORIZED);
        }

        String userRoleStr = auth.getAuthorities().stream()
                .findFirst()
                .map(a -> a.getAuthority().replace("ROLE_", ""))
                .orElse("");

        boolean hasRole = Arrays.stream(requiredRoles)
                .anyMatch(role -> role.name().equals(userRoleStr));

        if (!hasRole) {
            throw new ForbiddenException(ErrorCode.FORBIDDEN);
        }

        return joinPoint.proceed();
    }
}
