// PM2: one API process per CPU core plus one worker.
module.exports = {
  apps: [
    {
      name: "logistics-api",
      script: "src/server.js",
      exec_mode: "cluster",
      instances: "max",
      wait_ready: true,
      listen_timeout: 15000,
      kill_timeout: 12000,
      max_memory_restart: "1G",
      env_production: { NODE_ENV: "production", RUN_WORKER_IN_API: "false", TRUST_PROXY: 1 }
    },
    {
      name: "logistics-worker",
      script: "src/queues/trafficWorker.js",
      instances: 1,
      kill_timeout: 12000,
      env_production: { NODE_ENV: "production" }
    }
  ]
};
