import 'dotenv/config';
import app from './app';

const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
  console.log(`[Orchestrator] V1 MVP Server is running on http://localhost:${PORT}`);
  console.log(`[Orchestrator] Ready to receive provisioning signals from the Builder UI.`);
});
