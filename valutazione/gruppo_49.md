# Gruppo 49

**Voto progetto (somma 4 task):** 31.52

## Punteggi Task 1
Criteri di valutazione:
- Business model: 2 %
- Stakeholders: 1 %
- Context diagram: 9 %
- Interfaces: 7 %
- Personas: 2 %
- Stories: 2 %
- Functional requirements (FR): 15 %
- Non‑functional requirements (NFR): 10 %
- Use cases: 10 %
- UCD (User‑Centered Design): 10 %
- Glossario: 10 %
- System design: 5 %
- Deployment diagram: 5 %
- Estimate by size: 3 %
- Product decomposition: 3 %
- Activity decomposition: 3 %
- Summary: 1 %
- Timesheet: 2 %

|   Gruppo |   Business model |   Stakeholders |   Context diagram |   Interfaces |   Personas |   Stories |   FR |   NFR |   Use cases |   UCD |   Glossario |   System design |   Deployment diagram |   est by size |   product decomposition |   activity decomposition |   summary |   timesheet | 8   |   punti |
|---------:|-----------------:|---------------:|------------------:|-------------:|-----------:|----------:|-----:|------:|------------:|------:|------------:|----------------:|---------------------:|--------------:|------------------------:|-------------------------:|----------:|------------:|:----|--------:|
|       49 |              100 |             95 |               100 |          100 |        100 |       100 |  100 |    75 |          95 |   100 |          90 |              75 |                   90 |           100 |                     100 |                       80 |       100 |         100 |     |    7.49 |

## Commenti Task 1
|   Gruppo | Commento Business model   | Commento Stakeholders                                                                                              | Commento Context diagram   | Commento Interfaces   | Commento Personas   | Commento Stories   | Commento FR   | Commento NFR                                                                                                     | Commento Use cases                                                           | Commento UCD   | Commento Glossario                                                                          | Commento System design                                    | Commento Deployment diagram                              | Commento est by size   | Commento product decomposition   | Commento activity decomposition                              | Commento summary                         |
|---------:|:--------------------------|:-------------------------------------------------------------------------------------------------------------------|:---------------------------|:----------------------|:--------------------|:-------------------|:--------------|:-----------------------------------------------------------------------------------------------------------------|:-----------------------------------------------------------------------------|:---------------|:--------------------------------------------------------------------------------------------|:----------------------------------------------------------|:---------------------------------------------------------|:-----------------------|:---------------------------------|:-------------------------------------------------------------|:-----------------------------------------|
|       49 |                           | internet providers un po borderline, anche la suddivisione in tipi di utenti risulta ridondante in questo contesto |                            |                       |                     |                    |               | NFR4 errato, il server riceve date nel formato ISO ma con qualsiasi timezone, deve convertirle e salvarle in UTC | ben fatto, manca solo il riferimento ai codici di errore definiti nelle spec |                | measurements non esiste realmente, is outlier e un atttributo di misurazione, non un'entita | manca il db, il server non va indicato in questo contesto | front end messo in opera su un server, non su un pc user |                        |                                  | front end non va stimato, nessuna parallelizzazione in gantt | analisi non particolarmente approfondita |

## Punteggi Task 2
**Griglia valutazione Acceptance Test:**

| Failure | Percentuale |
|:-------|:-----------|
| 0       | 100% |
| 1‑5     | 95%  |
| 6‑20    | 90%  |
| 21‑40   | 80%  |
| 41‑60   | 70%  |
| 61‑80   | 60%  |
| 81‑100  | 50%  |
| 101‑149 | 30%  |
| 150‑200 | 20%  |

|   Gruppo |   Statement Coverage |   Branch Coverage |   Function Coverage |   Line Coverage |   #Fails Acceptance |   pt_Statement Cov |   pt_Branch Coverage |   pt_Function Coverage |   pt_Line Coverage |   fail_pct |   pt_acceptances |   punti |
|---------:|---------------------:|------------------:|--------------------:|----------------:|--------------------:|-------------------:|---------------------:|-----------------------:|-------------------:|-----------:|-----------------:|--------:|
|       49 |                99.02 |             90.52 |               98.82 |              99 |                   2 |               1.68 |                 1.54 |                   1.68 |               1.68 |       0.95 |             9.69 |   16.28 |

## Punteggi Task 3
**Griglia valutazione Task 3 (linee modificate → percentuale):**

| Intervallo | Percentuale |
|:-----------|:-----------|
| 0             | 100% |
| 1‑50          | 95%  |
| 51‑100        | 90%  |
| 101‑200       | 80%  |
| 201‑300       | 70%  |
| 301‑400       | 60%  |
| 401‑500       | 50%  |
| 501‑600       | 40%  |
| 601‑700       | 30%  |
| 801‑900       | 20%  |
| 901‑1000      | 10%  |

|   Gruppo |   Insertions |   Deletions |   Totale |   pct_total |   points5 |
|---------:|-------------:|------------:|---------:|------------:|----------:|
|       49 |            3 |           2 |        5 |        0.95 |      4.75 |

## Punteggi Task 4
|   Gruppo |   Docker |   punti |
|---------:|---------:|--------:|
|       49 |      100 |       3 |

## Contributo Studenti
Il coefficiente di contributo di ciascun studente si basa sulla percentuale di commit effettuati nel proprio gruppo (`commit / totale_commit`).
Gruppo di **4 persone** – soglie del coefficiente:
- oltre 75 % → 1.5
- 51‑75 % → 1.3
- 36‑50 % → 1.1
- 15‑35 % → 1.0
- 10‑14 % → 0.9
- 5‑9 % → 0.8
- 0‑4 % → 0.6

Gruppo di **3 persone** – soglie:
- oltre 75 % → 1.5
- 61‑75 % → 1.2
- 41‑60 % → 1.1
- 20‑40 % → 1.0
- 5‑9 % → 0.8
- 0‑4 % → 0.6

Il coefficiente catme pesa 0.8, quello dei commit 0.2, poi si scala in modo che il valore più alto del gruppo valga 1 e gli altri proporzionalmente.

|     ID | Cognome    | Nome            |   coefficiente catme |   commit |   coefficiente commit |   coefficiente progetto scalato |
|-------:|:-----------|:----------------|---------------------:|---------:|----------------------:|--------------------------------:|
| 339356 | LATINO     | GIUSEPPE        |                 0.92 |       13 |                   0.9 |                            0.86 |
| 347640 | KOSTADINOV | ILIYAN PLAMENOV |                 1    |       29 |                   1   |                            0.94 |
| 342937 | OGGERO     | PAOLO           |                 1.05 |       42 |                   1.1 |                            1    |
| 343850 | GOLIC      | STEFAN          |                 1.03 |       23 |                   1   |                            0.97 |

## Calcolo voti individuali
Per ciascun appello: `0,6 × voto esame + 0,4 × voto progetto`.
- Se il voto esame è **< 18** il risultato è **INS** (insufficiente).
- Se il totale è **≥ 32,5** viene assegnato **30 L**.
- Gli studenti con `esperimento = 1` ricevono **+1 punto** sul voto finale dell’appello (senza superare 30).

## Voti Studenti
|     ID | Cognome    | Nome            |   voto progetto |   esperimento | voto primo appello   | voto finale primo appello   | voto secondo appello   | voto finale secondo appello   |
|-------:|:-----------|:----------------|----------------:|--------------:|:---------------------|:----------------------------|:-----------------------|:------------------------------|
| 339356 | LATINO     | GIUSEPPE        |           27.11 |             0 | 26,47                | 27                          |                        |                               |
| 347640 | KOSTADINOV | ILIYAN PLAMENOV |           29.63 |             1 |                      |                             | 24,07                  | 28                            |
| 342937 | OGGERO     | PAOLO           |           31.52 |             1 | 27,83                | 30                          |                        |                               |
| 343850 | GOLIC      | STEFAN          |           30.57 |             1 | 29,33                | 30                          |                        |                               |