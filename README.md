# Assume GUI

A web frontend to build, run and inspect energy market simulations using the [ASSUME framework](https://github.com/assume-framework/assume).

## Start using Docker

1. Clone this repository.
2. Create a `.env` file next to `compose.yml`:

   ```sh
   # Must match docker_configs/datasources/datasource.yml
   POSTGRES_USER=assume
   POSTGRES_PASSWORD=assume
   GRAFANA_USER=admin
   GRAFANA_PASSWORD=change-me
   # The address under which you open the GUI
   GRAFANA_SCHEMA=http
   GRAFANA_DOMAIN=localhost:9090
   ```

3. Run `docker compose up -d` and open <http://localhost:9090>.

## Run from source

Requires Node.js 22, Python 3.10+ and Docker (for the database and Grafana, with the `.env` file from above).

```sh
docker compose up -d assume_db grafana

npm clean-install
npm run build

python -m venv .venv
source .venv/bin/activate
pip install -e .
assume-gui
```

The app runs at <http://localhost:8000>. For the latest ASSUME changes, run `pip install git+https://github.com/assume-framework/assume`.

For frontend development, keep the backend running and start `npm run dev` in a second terminal.

## Configuration

The backend reads these environment variables (not from `.env`):

| Variable | Default |
| --- | --- |
| `DATABASE_URL` | `postgresql://assume@localhost:5432/assume?password=assume` |
| `GRAFANA_BASE_URL` | `http://localhost:3000` |
| `OPENAI_BASE_URL` | `https://api.openai.com` |
| `OPENAI_API_KEY` | *(empty)* |

The `OPENAI_*` variables are only needed for the chat. To use it with Docker, add them to the `assume-gui` service in `compose.yml`.

## Old scenario files

Convert scenario files in the old format before uploading them: `python scripts/convert_flow.py old.json new.json`
