
import { createClient } from '@supabase/supabase-js';

// REMPLACEZ PAR VOS VRAIES VALEURS DEPUIS LE DASHBOARD SUPABASE
// Project Settings -> API
const supabaseUrl = 'https://btkcwkeyoxypcswiwons.supabase.co';
const supabaseKey = 'sb_publishable_XkaVtEX46Pcug98ic6P4nA_q1C3CjzI'; // Doit commencer par "eyJhbG..."

export const supabase = createClient(supabaseUrl, supabaseKey);

/* 
  IMPORTANT : Si l'ajout d'agent ne fonctionne pas, vérifiez que vous avez 
  désactivé le RLS ou ajouté une politique d'accès dans Supabase :
  
  1. Allez dans Table Editor -> agents
  2. Cliquez sur "RLS disabled" (ou créez une Policy "Allow All" pour tester)
  
  SCRIPT SQL À RÉ-EXÉCUTER SI BESOIN (SQL Editor) :
  
  CREATE TABLE IF NOT EXISTS agents (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS attendance (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    agent_id UUID REFERENCES agents(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    status TEXT CHECK (status IN ('WORK', 'REST')),
    UNIQUE(agent_id, date)
  );
*/
