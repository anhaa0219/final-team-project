/** The deployment this server runs. Built once per deployment, so it is a static file. */
export function GET() {
  return Response.json({ version: process.env.APP_VERSION ?? 'dev' });
}
