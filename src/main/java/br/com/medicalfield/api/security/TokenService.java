package br.com.medicalfield.api.security;

import br.com.medicalfield.api.entity.Profissional;

import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.security.*;
import java.security.interfaces.RSAPublicKey;
import java.security.interfaces.RSAPrivateCrtKey;
import java.security.spec.*;
import java.time.Instant;
import java.util.*;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jose.jwk.JWKSet;
import com.nimbusds.jose.jwk.source.ImmutableJWKSet;

/**
 * RS256: as outras APIs recebem somente a chave pública, nunca a privada.
 */
@Service
public class TokenService {
    private final RSAPublicKey publicKey;
    private final JwtEncoder encoder;
    private final String issuer, audience;
    private final long minutes;

    public TokenService(@Value("${app.jwt.key-directory:}") String directory,
                        @Value("${app.jwt.issuer:medicalfield}") String issuer,
                        @Value("${app.jwt.audience:medicalfield}") String audience,
                        @Value("${app.jwt.duration-minutes:60}") long minutes) throws Exception {
        this.issuer = issuer;
        this.audience = audience;
        this.minutes = minutes;
        if (minutes < 1 || minutes > 1440)
            throw new IllegalArgumentException("Duração do token deve estar entre 1 e 1440 minutos");
        // As chaves ficam fora do repositório, inclusive quando a configuração não foi informada.
        Path folder = directory.isBlank() ? Path.of(System.getProperty("user.home"), ".medicalfield", "keys") : Path.of(directory);
        Files.createDirectories(folder);
        Path privatePath = folder.resolve("private.pem"), publicPath = folder.resolve("public.pem");
        KeyFactory factory = KeyFactory.getInstance("RSA");
        RSAPrivateCrtKey privateKey;
        if (Files.exists(privatePath)) {
            String encoded = Files.readString(privatePath).replaceAll("-----[^-]+-----", "");
            privateKey = (RSAPrivateCrtKey) factory.generatePrivate(new PKCS8EncodedKeySpec(Base64.getMimeDecoder().decode(encoded)));
            publicKey = (RSAPublicKey) factory.generatePublic(new RSAPublicKeySpec(privateKey.getModulus(), privateKey.getPublicExponent()));
        } else {
            var generator = KeyPairGenerator.getInstance("RSA");
            generator.initialize(3072);
            var pair = generator.generateKeyPair();
            publicKey = (RSAPublicKey) pair.getPublic();
            privateKey = (RSAPrivateCrtKey) pair.getPrivate();
            if (Files.getFileStore(folder).supportsFileAttributeView("posix")) {
                Files.createFile(privatePath, java.nio.file.attribute.PosixFilePermissions.asFileAttribute(
                        java.nio.file.attribute.PosixFilePermissions.fromString("rw-------")));
                Files.writeString(privatePath, pem("PRIVATE KEY", privateKey.getEncoded()), StandardCharsets.US_ASCII);
            } else
                Files.writeString(privatePath, pem("PRIVATE KEY", privateKey.getEncoded()), StandardCharsets.US_ASCII, StandardOpenOption.CREATE_NEW);
        }
        Files.writeString(publicPath, pem("PUBLIC KEY", publicKey.getEncoded()), StandardCharsets.US_ASCII);
        RSAKey key = new RSAKey.Builder(publicKey).privateKey(privateKey).keyID("medicalfield-rs256").build();
        encoder = new NimbusJwtEncoder(new ImmutableJWKSet<>(new JWKSet(key)));
    }

    private static String pem(String label, byte[] data) {
        return "-----BEGIN " + label + "-----\n" + Base64.getMimeEncoder(64, new byte[]{10}).encodeToString(data) + "\n-----END " + label + "-----\n";
    }

    public RSAPublicKey publicKey() {
        return publicKey;
    }

    public String publicPem() {
        return pem("PUBLIC KEY", publicKey.getEncoded());
    }

    public String issuer() {
        return issuer;
    }

    public String audience() {
        return audience;
    }

    public long expiresInSeconds() {
        return minutes * 60;
    }

    public String issue(Profissional professional) {
        Instant now = Instant.now();
        var claims = JwtClaimsSet.builder().issuer(issuer).audience(List.of(audience)).subject(professional.getId().toString())
                .issuedAt(now).expiresAt(now.plusSeconds(expiresInSeconds())).id(UUID.randomUUID().toString())
                .claim("credencial", professional.getCredencial())
                .claim("roles", professional.getAdministrador() ? List.of("ADMIN", "PROFISSIONAL") : List.of("PROFISSIONAL")).build();
        return encoder.encode(JwtEncoderParameters.from(JwsHeader.with(SignatureAlgorithm.RS256).keyId("medicalfield-rs256").build(), claims)).getTokenValue();
    }
}
