package com.vipul.transit.config;

import javax.net.ssl.*;
import java.security.cert.X509Certificate;

public class UnsafeSslUtil {

    public static void disableSslVerification() {

        try {

            TrustManager[] trustAllCerts =
                    new TrustManager[]{
                            new X509TrustManager() {

                                @Override
                                public void checkClientTrusted(
                                        X509Certificate[] chain,
                                        String authType) {
                                }

                                @Override
                                public void checkServerTrusted(
                                        X509Certificate[] chain,
                                        String authType) {
                                }

                                @Override
                                public X509Certificate[] getAcceptedIssuers() {
                                    return new X509Certificate[0];
                                }
                            }
                    };

            SSLContext sslContext =
                    SSLContext.getInstance("TLS");

            sslContext.init(
                    null,
                    trustAllCerts,
                    new java.security.SecureRandom());

            HttpsURLConnection.setDefaultSSLSocketFactory(
                    sslContext.getSocketFactory());

            HttpsURLConnection.setDefaultHostnameVerifier(
                    (hostname, session) -> true);

        } catch (Exception ex) {

            throw new RuntimeException(ex);
        }
    }
}