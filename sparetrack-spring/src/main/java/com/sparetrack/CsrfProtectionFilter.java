
package com.sparetrack;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Set;

public class CsrfProtectionFilter extends OncePerRequestFilter {

    private static final Set<String> SAFE_METHODS =
        Set.of("GET", "HEAD", "OPTIONS");

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        if (!SAFE_METHODS.contains(request.getMethod())) {

            String header =
                request.getHeader("X-Requested-With");

            if (!"XMLHttpRequest".equals(header)) {

                response.sendError(
                    HttpServletResponse.SC_FORBIDDEN,
                    "Required security header missing"
                );

                return;
            }
        }

        filterChain.doFilter(request, response);
    }
}
