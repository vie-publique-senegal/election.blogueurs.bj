#!/usr/bin/env python3
"""
generate_seed.py
Lit STATS_LEI_2026_09_12_2025.xlsx et génère des fichiers JSON
prêts pour import dans Directus (via SDK ou directus-sync).

Usage (depuis la racine du projet):
  python scripts/generate_seed.py
  # ou avec un fichier Excel spécifique:
  python scripts/generate_seed.py "STATS_LEI_2026 09 12 2025.xlsx"

Produit:
  seed/lei_departements.json
  seed/lei_communes.json
  seed/lei_arrondissements.json
  seed/lei_villages_quartiers.json
"""
import pandas as pd, json, re, os, sys
from pathlib import Path

# Déterminer le dossier racine du projet (parent du dossier scripts)
SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent
SEED_DIR = PROJECT_ROOT / 'seed'

# Fichier Excel par défaut ou celui passé en argument
DEFAULT_EXCEL = "STATS_LEI_2026 09 12 2025.xlsx"
EXCEL = PROJECT_ROOT / (sys.argv[1] if len(sys.argv) > 1 else DEFAULT_EXCEL)

def slugify(s):
    s = str(s).lower().strip()
    s = re.sub(r'[àáâã]', 'a', s)
    s = re.sub(r'[éèêë]', 'e', s)
    s = re.sub(r'[îï]', 'i', s)
    s = re.sub(r'[ôõ]', 'o', s)
    s = re.sub(r'[ùûü]', 'u', s)
    s = re.sub(r'[^a-z0-9]+', '-', s)
    return s.strip('-')

os.makedirs(SEED_DIR, exist_ok=True)
xl = pd.read_excel(EXCEL, sheet_name=None)

# ── DÉPARTEMENTS ──────────────────────────────────────────────────────────────
df_d = xl['DEPARTEMENT'].copy()
df_d.columns = df_d.columns.str.strip()
# Ignorer la ligne TOTAL si présente
df_d = df_d[df_d['DEPARTEMENT'].str.upper().str.strip() != 'TOTAL'].reset_index(drop=True)

depts = []
for i, row in df_d.iterrows():
    depts.append({
        "id": i + 1,
        "nom": str(row['DEPARTEMENT']).strip().title(),
        "slug": slugify(row['DEPARTEMENT']),
        "nb_commune": int(row['NB_COMMUNE']),
        "nb_arrondissement": int(row['NB_ARR']),
        "nb_villages_quartiers": int(row['NB_VILLAGES_QUARTIERS']),
        "nb_cv": int(row['NB_CV']),
        "nb_pv": int(row['NB_PV']),
        "hommes": int(row['HOMMES']),
        "femmes": int(row['FEMMES']),
        "inscrits": int(row['INSCRITS']),
        "status": "published"
    })

slug_to_dept_id = {d['slug']: d['id'] for d in depts}
with open(SEED_DIR / 'lei_departements.json', 'w', encoding='utf-8') as f:
    json.dump(depts, f, ensure_ascii=False, indent=2)
print(f"✓ lei_departements.json — {len(depts)} lignes")

# ── COMMUNES ──────────────────────────────────────────────────────────────────
df_c = xl['COMMUNE'].copy()
df_c.columns = df_c.columns.str.strip()
df_c = df_c[df_c['COMMUNE'].notna()].reset_index(drop=True)

communes = []
for i, row in df_c.iterrows():
    dept_slug = slugify(row['DEPARTEMENT'])
    communes.append({
        "id": i + 1,
        "nom": str(row['COMMUNE']).strip().title(),
        "slug": slugify(row['COMMUNE']),
        "departement": slug_to_dept_id.get(dept_slug),
        "departement_slug": dept_slug,
        "nb_arrondissement": int(row['NB_ARROND']),
        "nb_villages_quartiers": int(row['NB_VILLAGE_QUARTIERS']),
        "nb_cv": int(row['NB_CV']),
        "nb_pv": int(row['NB_PV']),
        "hommes": int(row['HOMMES']),
        "femmes": int(row['FEMMES']),
        "inscrits": int(row['INSCRITS']),
        "status": "published"
    })

slug_to_commune_id = {c['slug']: c['id'] for c in communes}
with open(SEED_DIR / 'lei_communes.json', 'w', encoding='utf-8') as f:
    json.dump(communes, f, ensure_ascii=False, indent=2)
print(f"✓ lei_communes.json — {len(communes)} lignes")

# ── ARRONDISSEMENTS ────────────────────────────────────────────────────────────
df_a = xl['ARRONDISSEMENT'].copy()
df_a.columns = df_a.columns.str.strip()
df_a = df_a[df_a['ARRONDISSEMENT'].notna()].reset_index(drop=True)

arrondissements = []
for i, row in df_a.iterrows():
    com_slug = slugify(row['COMMUNE'])
    arrondissements.append({
        "id": i + 1,
        "nom": str(row['ARRONDISSEMENT']).strip().title(),
        "slug": slugify(row['ARRONDISSEMENT']),
        "commune": slug_to_commune_id.get(com_slug),
        "commune_slug": com_slug,
        "departement_slug": slugify(row['DEPARTEMENT']),
        "nb_villages_quartiers": int(row['NB_VILLAGES_QUARTIERS']),
        "nb_cv": int(row['NB_CV']),
        "nb_pv": int(row['NB_PV']),
        "hommes": int(row['HOMMES']),
        "femmes": int(row['FEMMES']),
        "inscrits": int(row['INSCRITS']),
        "status": "published"
    })

slug_to_arr_id = {}
for a in arrondissements:
    key = f"{a['commune_slug']}__{a['slug']}"
    slug_to_arr_id[key] = a['id']

with open(SEED_DIR / 'lei_arrondissements.json', 'w', encoding='utf-8') as f:
    json.dump(arrondissements, f, ensure_ascii=False, indent=2)
print(f"✓ lei_arrondissements.json — {len(arrondissements)} lignes")

# ── VILLAGES / QUARTIERS ───────────────────────────────────────────────────────
df_v = xl['VILLAGE_QUARTIER'].copy()
df_v.columns = df_v.columns.str.strip()
df_v = df_v[df_v['VILLAGE_QUARTIER'].notna()].reset_index(drop=True)

villages = []
for i, row in df_v.iterrows():
    com_slug = slugify(row['COMMUNE'])
    arr_slug = slugify(row['ARRONDISSEMENT'])
    arr_key = f"{com_slug}__{arr_slug}"
    villages.append({
        "id": i + 1,
        "nom": str(row['VILLAGE_QUARTIER']).strip().title(),
        "slug": slugify(row['VILLAGE_QUARTIER']),
        "arrondissement": slug_to_arr_id.get(arr_key),
        "arrondissement_slug": arr_slug,
        "commune_slug": com_slug,
        "departement_slug": slugify(row['DEPARTEMENT']),
        "nb_cv": int(row['NOMBRE_CV']),
        "nb_pv": int(row['NOMBRE_PV']),
        "hommes": int(row['EFFECTIF_HOMME']),
        "femmes": int(row['EFFECTIF_FEMME']),
        "inscrits": int(row['NOMBRE_ELECTEURS']),
        "status": "published"
    })

with open(SEED_DIR / 'lei_villages_quartiers.json', 'w', encoding='utf-8') as f:
    json.dump(villages, f, ensure_ascii=False, indent=2)
print(f"✓ lei_villages_quartiers.json — {len(villages)} lignes")

# ── RÉSUMÉ ────────────────────────────────────────────────────────────────────
total = sum(d['inscrits'] for d in depts)
print(f"\n── Résumé ──────────────────────────")
print(f"  Départements :      {len(depts):>5}")
print(f"  Communes :          {len(communes):>5}")
print(f"  Arrondissements :   {len(arrondissements):>5}")
print(f"  Villages/Quartiers: {len(villages):>5}")
print(f"  Total inscrits :    {total:>10,}")
# Vérif FK intégrité
missing_comm = [c for c in communes if c['departement'] is None]
missing_arr  = [a for a in arrondissements if a['commune'] is None]
missing_vil  = [v for v in villages if v['arrondissement'] is None]
if missing_comm: print(f"  ⚠ Communes sans dept FK: {len(missing_comm)}")
if missing_arr:  print(f"  ⚠ Arrondt sans commune FK: {len(missing_arr)}")
if missing_vil:  print(f"  ⚠ Villages sans arrondt FK: {len(missing_vil)}")
if not missing_comm and not missing_arr and not missing_vil:
    print("  ✓ Toutes les FK sont résolues")
