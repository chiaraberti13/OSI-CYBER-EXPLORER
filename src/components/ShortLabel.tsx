/**
 * Action buttons show a single summarising word instead of a sentence. The full text stays in the
 * accessible name (sr-only), so the visible label is always contained in it (WCAG 2.5.3) and
 * assistive technologies still announce the complete action.
 */
const SHORT: Record<string, string> = {
  // Pivoting lab
  'Attiva la simulazione': 'Attiva',
  'Enable simulation': 'Enable',
  'Avanza di 5 minuti': '+5 min',
  'Advance by 5 minutes': '+5 min',
  'Simula il flusso selezionato': 'Simula',
  'Simulate selected flow': 'Simulate',
  // Password / hash lab
  'Azzera la simulazione': 'Azzera',
  'Reset simulation': 'Reset',
  'Simula tentativi online': 'Online',
  'Simulate online attempts': 'Online',
  'Confronta i profili offline': 'Offline',
  'Compare offline profiles': 'Offline',
  // Exploit workbench
  'Esegui simulazione locale': 'Esegui',
  'Run local simulation': 'Run',
  // Assessment workspace
  'Scope da confermare prima di iniziare': 'Scope',
  'Confirm scope before starting': 'Scope',
  'Completa la fase precedente': 'Completa',
  'Complete the previous phase': 'Complete',
  'Carica evidenze simulate': 'Carica',
  'Load simulated evidence': 'Load',
  'Valuta l’ipotesi': 'Valuta',
  'Evaluate hypothesis': 'Evaluate',
  // Host audit lab
  'Raccogli evidenze selezionate': 'Raccogli',
  'Collect selected evidence': 'Collect',
  'Simula trasferimento autorizzato': 'Trasferimento',
  'Simulate authorized transfer': 'Transfer',
  'Pulisci sessione': 'Pulisci',
  'Clear session': 'Clear',
  // Web application lab
  'Ispeziona risposta HTTP': 'Ispeziona',
  'Inspect HTTP response': 'Inspect',
  'Scopri percorsi fixture': 'Scopri',
  'Discover fixture paths': 'Discover',
  'Invia tentativo login sintetico': 'Login',
  'Submit synthetic login attempt': 'Login',
  'Verifica accesso al profilo fixture-user-02': 'Profilo',
  'Check access to fixture-user-02 profile': 'Profile',
  'Applica remediation fixture': 'Applica',
  'Apply fixture remediations': 'Apply',
  'Esegui test di regressione': 'Regressione',
  'Run regression checks': 'Regression',
  'Azzera sessione': 'Azzera',
  'Reset session': 'Reset',
  // Dashboard
  'Apri il Laboratorio': 'Apri',
  'Open the Lab': 'Open'
};

export function ShortLabel({ text }: { text: string }) {
  const short = SHORT[text];
  if (!short) return <>{text}</>;
  return (
    <>
      <span aria-hidden="true">{short}</span>
      <span className="sr-only">{text}</span>
    </>
  );
}
