package br.com.medicalfield.api.config;

import java.util.*;

import jakarta.servlet.DispatcherType;
import org.springframework.context.annotation.*;
import org.springframework.core.annotation.Order;
import org.springframework.security.authentication.*;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.core.*;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AnonymousAuthenticationFilter;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import br.com.medicalfield.api.service.ProfissionalService;
import br.com.medicalfield.api.security.*;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {
    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    UserDetailsService userDetailsService(ProfissionalService service) {
        return credencial -> {
            var profissional = service.buscarPorCredencial(credencial);
            return User.withUsername(profissional.getCredencial()).password(profissional.getSenhaHash())
                    .roles(profissional.getAdministrador() ? new String[]{"ADMIN", "PROFISSIONAL"} : new String[]{"PROFISSIONAL"})
                    .disabled(!profissional.getAtivo()).build();
        };
    }

    @Bean
    AuthenticationManager authenticationManager(UserDetailsService users, PasswordEncoder encoder) {
        var provider = new DaoAuthenticationProvider(users);
        provider.setPasswordEncoder(encoder);
        return new ProviderManager(provider);
    }

    @Bean
    JwtDecoder jwtDecoder(TokenService tokens) {
        var decoder = NimbusJwtDecoder.withPublicKey(tokens.publicKey()).build();
        decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<>(JwtValidators.createDefaultWithIssuer(tokens.issuer()),
                jwt -> jwt.getAudience().contains(tokens.audience()) && jwt.getExpiresAt() != null
                        ? OAuth2TokenValidatorResult.success() : OAuth2TokenValidatorResult.failure(new OAuth2Error("invalid_token"))));
        return decoder;
    }

    @Bean
    JwtAuthenticationConverter jwtConverter(ProfissionalService service) {
        var converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(jwt -> {
            br.com.medicalfield.api.entity.Profissional profissional;
            try {
                profissional = service.buscar(UUID.fromString(jwt.getSubject()));
            } catch (RuntimeException e) {
                throw new OAuth2AuthenticationException(new OAuth2Error("invalid_token"));
            }
            if (!profissional.getAtivo()) throw new OAuth2AuthenticationException(new OAuth2Error("invalid_token"));
            List<org.springframework.security.core.GrantedAuthority> roles = new ArrayList<>();
            roles.add(new SimpleGrantedAuthority("ROLE_PROFISSIONAL"));
            if (profissional.getAdministrador()) roles.add(new SimpleGrantedAuthority("ROLE_ADMIN"));
            return roles;
        });
        return converter;
    }

    @Bean
    @Order(1)
    SecurityFilterChain portal(HttpSecurity http, UsuarioAtual atual, ProfissionalService service) throws Exception {
        return http.securityMatcher("/portal/**", "/login", "/logout")
                .authorizeHttpRequests(a -> a.requestMatchers("/login").permitAll().anyRequest().hasRole("ADMIN"))
                .formLogin(f -> f.loginPage("/login").successHandler((req, res, auth) -> {
                    req.setAttribute("professionalId", service.buscarPorCredencial(auth.getName()).getId());
                    res.sendRedirect(req.getContextPath() + "/portal");
                }).failureUrl("/login?erro"))
                .logout(l -> l.addLogoutHandler((req, res, auth) -> {
                    if (auth != null)
                        req.setAttribute("professionalId", service.buscarPorCredencial(auth.getName()).getId());
                }).logoutSuccessUrl("/login?saiu"))
                .addFilterAfter(new ActorFilter(atual), AnonymousAuthenticationFilter.class).build();
    }

    @Bean
    @Order(2)
    SecurityFilterChain api(HttpSecurity http, UsuarioAtual atual, JwtAuthenticationConverter converter) throws Exception {
        return http.csrf(c -> c.disable())
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(a -> a.dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
                        .requestMatchers(org.springframework.http.HttpMethod.POST, "/auth/login").permitAll()
                        // Interface de login e arquivos offline. As APIs clínicas continuam autenticadas.
                        .requestMatchers(org.springframework.http.HttpMethod.GET, "/cliente/**", "/favicon.ico", "/favicon.svg").permitAll()
                        .anyRequest().authenticated())
                .oauth2ResourceServer(o -> o.jwt(j -> j.jwtAuthenticationConverter(converter)))
                .addFilterAfter(new ActorFilter(atual), AnonymousAuthenticationFilter.class).build();
    }
}

