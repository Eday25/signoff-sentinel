import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Button, Heading, Inline, Lozenge, SectionMessage, Spinner, Stack, Text,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const APPEARANCE = {
  READY: 'success', CONDITIONAL: 'moved',
  'STALE — RE-APPROVE': 'removed', 'NO SIGN-OFF': 'removed', REJECTED: 'removed',
};

const App = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const load = () => {
    setError(null);
    invoke('getSignoffAudit').then(setData).catch((e) => setError(e.message || String(e)));
  };
  useEffect(load, []);

  if (error) return (
    <SectionMessage title="Signoff Sentinel could not audit this issue" appearance="error">
      <Text>{error}</Text>
    </SectionMessage>
  );
  if (!data) return <Inline space="space.100"><Spinner /><Text>Auditing approvals…</Text></Inline>;

  return (
    <Stack space="space.150">
      <Inline space="space.100" alignBlock="center">
        <Heading size="medium">{data.score}/100</Heading>
        <Lozenge appearance={APPEARANCE[data.verdict] || 'default'}>{data.verdict}</Lozenge>
      </Inline>
      <Text>Approvers: {data.approvers.join(', ') || 'none recorded'}</Text>
      {data.missingRoles.length > 0 && (
        <Text>Missing sign-off: {data.missingRoles.join(', ')}</Text>
      )}
      {data.staleChanges.length > 0 && (
        <Stack space="space.075">
          <Heading size="small">Changed after approval</Heading>
          {data.staleChanges.map((c, i) => (
            <Text key={i}>• {c.field}: "{c.from || '—'}" → "{c.to || '—'}"</Text>
          ))}
        </Stack>
      )}
      {data.findings.length > 0 && (
        <Stack space="space.075">
          <Heading size="small">Findings</Heading>
          {data.findings.map((f, i) => <Text key={i}>• [{f.level}] {f.message}</Text>)}
        </Stack>
      )}
      <Stack space="space.075">
        <Heading size="small">Next actions</Heading>
        {data.nextActions.map((a, i) => <Text key={i}>• {a}</Text>)}
      </Stack>
      <Text>Receipt {data.receipt.id} — deterministic, re-runnable, no LLM.</Text>
      <Button onClick={load}>Re-audit</Button>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode><App /></React.StrictMode>
);
