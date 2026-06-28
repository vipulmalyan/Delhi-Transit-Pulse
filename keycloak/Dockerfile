FROM quay.io/keycloak/keycloak:26.3

ENV KC_HEALTH_ENABLED=true
ENV KC_METRICS_ENABLED=true
ENV KC_DB=postgres

RUN /opt/keycloak/bin/kc.sh build

EXPOSE 10000

ENTRYPOINT ["/opt/keycloak/bin/kc.sh"]

CMD [
  "start",
  "--http-enabled=true",
  "--http-port=10000",
  "--http-host=0.0.0.0"
]