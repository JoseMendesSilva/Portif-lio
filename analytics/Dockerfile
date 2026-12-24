FROM python:3.12-alpine
WORKDIR /srv
COPY analytics/server.py /srv/server.py
RUN mkdir -p /data && chown -R 65532:65532 /data /srv
USER 65532
EXPOSE 8080
CMD ["python", "server.py"]
