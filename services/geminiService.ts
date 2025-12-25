
import { GoogleGenAI, Type } from "@google/genai";
import { Subject, StudyInsight, DailyStudyPlan } from "../types";

// Initialize using the environment variable directly as required by guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getStudyInsights = async (subjects: Subject[], totalCycleHours: number): Promise<StudyInsight> => {
  // Pegamos a duração do bloco baseada na primeira disciplina para o prompt ser coerente
  const blockDuration = totalCycleHours / Math.max(1, subjects.reduce((sum, s) => sum + s.weight, 0));

  const prompt = `Analise este ciclo de estudos baseado em blocos fixos de ${blockDuration.toFixed(1)} horas por unidade de peso: 
  Duração total de uma volta no ciclo: ${totalCycleHours} horas.
  Disciplinas: ${subjects.map(s => `${s.name} (Peso: ${s.weight} = ${(s.weight * blockDuration).toFixed(1)}h)`).