--
-- PostgreSQL database dump
--

\restrict 9LpjE6bX7XaaU2zAr4Ric5gaiW13WkoKdXeB30pKkHD9u3FraNaJC7lkA0jLjFp

-- Dumped from database version 16.14 (Ubuntu 16.14-0ubuntu0.24.04.1)
-- Dumped by pg_dump version 16.14 (Ubuntu 16.14-0ubuntu0.24.04.1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: IncomeType; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."IncomeType" AS ENUM (
    'RECURRING',
    'ONE_TIME'
);


ALTER TYPE public."IncomeType" OWNER TO postgres;

--
-- Name: LoanCategory; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."LoanCategory" AS ENUM (
    'LENT',
    'BORROWED'
);


ALTER TYPE public."LoanCategory" OWNER TO postgres;

--
-- Name: LoanStatus; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."LoanStatus" AS ENUM (
    'PENDING',
    'SETTLED'
);


ALTER TYPE public."LoanStatus" OWNER TO postgres;

--
-- Name: LoanType; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."LoanType" AS ENUM (
    'INTEREST_FREE',
    'INTEREST_BASED'
);


ALTER TYPE public."LoanType" OWNER TO postgres;

--
-- Name: PaymentMethod; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."PaymentMethod" AS ENUM (
    'CASH',
    'CARD',
    'UPI',
    'NET_BANKING',
    'OTHER'
);


ALTER TYPE public."PaymentMethod" OWNER TO postgres;

--
-- Name: RateType; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."RateType" AS ENUM (
    'MONTH',
    'YEAR'
);


ALTER TYPE public."RateType" OWNER TO postgres;

--
-- Name: Role; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."Role" AS ENUM (
    'USER',
    'ADMIN'
);


ALTER TYPE public."Role" OWNER TO postgres;

--
-- Name: SavingFrequency; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."SavingFrequency" AS ENUM (
    'DAILY',
    'WEEKLY',
    'MONTHLY',
    'QUARTERLY',
    'YEARLY',
    'ONE_TIME'
);


ALTER TYPE public."SavingFrequency" OWNER TO postgres;

--
-- Name: SavingType; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."SavingType" AS ENUM (
    'SAVING',
    'MUTUAL_FUND',
    'HEALTH',
    'TERM',
    'OTHER'
);


ALTER TYPE public."SavingType" OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


ALTER TABLE public._prisma_migrations OWNER TO postgres;

--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.audit_logs (
    id text NOT NULL,
    "userId" text NOT NULL,
    action text NOT NULL,
    entity text NOT NULL,
    "entityId" text,
    details jsonb,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.audit_logs OWNER TO postgres;

--
-- Name: credit_cards; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.credit_cards (
    id text NOT NULL,
    "userId" text NOT NULL,
    bank text NOT NULL,
    number text NOT NULL,
    "cardLimit" numeric(12,2) NOT NULL,
    expiry text NOT NULL,
    "cvvHash" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.credit_cards OWNER TO postgres;

--
-- Name: expenses; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.expenses (
    id text NOT NULL,
    "userId" text NOT NULL,
    title text NOT NULL,
    amount numeric(12,2) NOT NULL,
    category text NOT NULL,
    date date NOT NULL,
    method public."PaymentMethod" DEFAULT 'CASH'::public."PaymentMethod" NOT NULL,
    notes text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.expenses OWNER TO postgres;

--
-- Name: incomes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.incomes (
    id text NOT NULL,
    "userId" text NOT NULL,
    source text NOT NULL,
    amount numeric(12,2) NOT NULL,
    type public."IncomeType" DEFAULT 'RECURRING'::public."IncomeType" NOT NULL,
    date date NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.incomes OWNER TO postgres;

--
-- Name: lenders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.lenders (
    id text NOT NULL,
    "userId" text NOT NULL,
    name text NOT NULL,
    principal numeric(12,2) NOT NULL,
    rate numeric(5,2) NOT NULL,
    emi numeric(12,2) NOT NULL,
    tenure integer NOT NULL,
    "paidCount" integer DEFAULT 0 NOT NULL,
    "dueDate" integer DEFAULT 5 NOT NULL,
    "startDate" date NOT NULL,
    notes text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.lenders OWNER TO postgres;

--
-- Name: p2p_loans; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.p2p_loans (
    id text NOT NULL,
    "userId" text NOT NULL,
    category public."LoanCategory" DEFAULT 'LENT'::public."LoanCategory" NOT NULL,
    name text NOT NULL,
    mobile text,
    amount numeric(12,2) NOT NULL,
    date date NOT NULL,
    "returnDate" date,
    "loanType" public."LoanType" DEFAULT 'INTEREST_FREE'::public."LoanType" NOT NULL,
    rate numeric(5,2) DEFAULT 0 NOT NULL,
    "rateType" public."RateType" DEFAULT 'MONTH'::public."RateType" NOT NULL,
    status public."LoanStatus" DEFAULT 'PENDING'::public."LoanStatus" NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.p2p_loans OWNER TO postgres;

--
-- Name: p2p_repayments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.p2p_repayments (
    id text NOT NULL,
    "loanId" text NOT NULL,
    amount numeric(12,2) NOT NULL,
    date date NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.p2p_repayments OWNER TO postgres;

--
-- Name: savings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.savings (
    id text NOT NULL,
    "userId" text NOT NULL,
    name text NOT NULL,
    amount numeric(12,2) NOT NULL,
    frequency public."SavingFrequency" DEFAULT 'MONTHLY'::public."SavingFrequency" NOT NULL,
    type public."SavingType" DEFAULT 'SAVING'::public."SavingType" NOT NULL,
    total numeric(12,2) DEFAULT 0 NOT NULL,
    "paidCount" integer DEFAULT 0 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.savings OWNER TO postgres;

--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id text NOT NULL,
    email text NOT NULL,
    name text NOT NULL,
    "passwordHash" text NOT NULL,
    role public."Role" DEFAULT 'USER'::public."Role" NOT NULL,
    "refreshToken" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
93267da4-c89b-4c0f-a480-af71c5f1d6db	b68d69d910ee94967c0bcd85b6b94aabcd5affac65132169bafe78eb07e86645	2026-05-23 14:07:53.567653+00	20260523140753_demo	\N	\N	2026-05-23 14:07:53.394028+00	1
\.


--
-- Data for Name: audit_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.audit_logs (id, "userId", action, entity, "entityId", details, "createdAt") FROM stdin;
cmpifjf6h00015a2u81c23iru	cmpifbgad0000hsyd1l51o1an	LOGIN	user	cmpifbgad0000hsyd1l51o1an	\N	2026-05-23 14:14:20.053
cmpifkyxa00035a2unfs64x1k	cmpifbgad0000hsyd1l51o1an	DELETE	expense	cmpifbgbc000ehsydccjpq6ju	\N	2026-05-23 14:15:32.303
cmpifl0fu00055a2ubbzbj3o0	cmpifbgad0000hsyd1l51o1an	DELETE	expense	cmpifbgbc000chsydujrk2jrm	\N	2026-05-23 14:15:34.266
cmpifl2vy00075a2urwcgo2fo	cmpifbgad0000hsyd1l51o1an	DELETE	expense	cmpifbgbc000ahsyd4trgrnkc	\N	2026-05-23 14:15:37.438
cmpifl4sk00095a2uf33joxze	cmpifbgad0000hsyd1l51o1an	DELETE	expense	cmpifbgbc0009hsydgx9ts6na	\N	2026-05-23 14:15:39.908
cmpifl6e4000b5a2uwazu0xze	cmpifbgad0000hsyd1l51o1an	DELETE	expense	cmpifbgbc000fhsydmi9ny3w1	\N	2026-05-23 14:15:41.98
cmpifl7xo000d5a2ua4t8pun2	cmpifbgad0000hsyd1l51o1an	DELETE	expense	cmpifbgbc0008hsydh9d5nmxw	\N	2026-05-23 14:15:43.98
cmpifl9o9000f5a2u6mabdr5v	cmpifbgad0000hsyd1l51o1an	DELETE	expense	cmpifbgbc0006hsyds8qrrwu9	\N	2026-05-23 14:15:46.233
cmpiflbiu000h5a2uv0ag0gsz	cmpifbgad0000hsyd1l51o1an	DELETE	expense	cmpifbgbc000bhsyd4ji2qdsx	\N	2026-05-23 14:15:48.631
cmpifldg6000j5a2uy0jpkrio	cmpifbgad0000hsyd1l51o1an	DELETE	expense	cmpifbgbc000dhsyd907lwqmn	\N	2026-05-23 14:15:51.127
cmpiflez5000l5a2uxkphuuj9	cmpifbgad0000hsyd1l51o1an	DELETE	expense	cmpifbgbc0007hsyds3bmp8sf	\N	2026-05-23 14:15:53.105
cmpifq4e1000r5a2ujlhyj1zc	cmpifbgad0000hsyd1l51o1an	DELETE	expense	cmpiflstz000p5a2uw5vnqsh9	\N	2026-05-23 14:19:32.665
cmpifq5m9000t5a2ux2yqm9b1	cmpifbgad0000hsyd1l51o1an	DELETE	expense	cmpiflo3y000n5a2urdgmgzdz	\N	2026-05-23 14:19:34.257
cmpifu2nr000y5a2ubsqjhtfq	cmpifu2er000w5a2uhuo981ta	REGISTER	user	cmpifu2er000w5a2uhuo981ta	\N	2026-05-23 14:22:37.047
cmpifumoh00125a2uwz1dd569	cmpifu2er000w5a2uhuo981ta	CREATE	income	cmpifumnk00105a2ub74xn6pl	{"amount": 95000, "source": "Salary"}	2026-05-23 14:23:02.993
cmpifxb8200165a2uaxx19y90	cmpifu2er000w5a2uhuo981ta	CREATE	lender	cmpifxb7500145a2uu0nuri4j	{"emi": 8081, "name": "Money View", "principal": 150000}	2026-05-23 14:25:08.115
cmpig0156001k5a2uk4jbhi35	cmpifu2er000w5a2uhuo981ta	LOGIN	user	cmpifu2er000w5a2uhuo981ta	\N	2026-05-23 14:27:15.018
cmpig14r50001saun66uaon43	cmpifbgad0000hsyd1l51o1an	LOGIN	user	cmpifbgad0000hsyd1l51o1an	\N	2026-05-23 14:28:06.349
cmpig1sg80003saunh8a0nlcu	cmpifbgad0000hsyd1l51o1an	DELETE	expense	cmpifqdrd000v5a2u1gg2tmiq	\N	2026-05-23 14:28:37.065
cmpil4n9x000113arq2infon3	cmpifbgad0000hsyd1l51o1an	LOGIN	user	cmpifbgad0000hsyd1l51o1an	\N	2026-05-23 16:50:48.403
cmpil6ffr000313ar1ze0wucx	cmpifu2er000w5a2uhuo981ta	LOGIN	user	cmpifu2er000w5a2uhuo981ta	\N	2026-05-23 16:52:11.559
cmpin1l4f000913tmkxordwk2	cmpifu2er000w5a2uhuo981ta	LOGIN	user	cmpifu2er000w5a2uhuo981ta	\N	2026-05-23 17:44:24.88
cmpin2wt5000d13tmz4omvlez	cmpifu2er000w5a2uhuo981ta	LOGIN	user	cmpifu2er000w5a2uhuo981ta	\N	2026-05-23 17:45:26.681
\.


--
-- Data for Name: credit_cards; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.credit_cards (id, "userId", bank, number, "cardLimit", expiry, "cvvHash", "createdAt", "updatedAt") FROM stdin;
cmpin26x5000b13tmggkrifq4	cmpifu2er000w5a2uhuo981ta	asd	4567	150000.00	12/12	$2a$10$YWVr3cNU/f.tctELBskbyuROzQKYrXX5ZPGXB9sRCEHvrUp4KbPx6	2026-05-23 17:44:53.13	2026-05-23 17:44:53.13
\.


--
-- Data for Name: expenses; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.expenses (id, "userId", title, amount, category, date, method, notes, "createdAt", "updatedAt") FROM stdin;
cmpifxd4l00185a2uft18lnf2	cmpifu2er000w5a2uhuo981ta	EMI Payment: Money View	8081.00	EMI	2026-04-05	NET_BANKING	EMI payment 1/24	2026-05-23 14:25:10.58	2026-05-23 14:25:52.545
cmpifxdxh001a5a2ugyj08pjn	cmpifu2er000w5a2uhuo981ta	EMI Payment: Money View	8081.00	EMI	2026-03-05	NET_BANKING	EMI payment 2/24	2026-05-23 14:25:11.619	2026-05-23 14:26:02.581
cmpifxeju001c5a2uyquf6ej5	cmpifu2er000w5a2uhuo981ta	EMI Payment: Money View	8081.00	EMI	2026-02-05	NET_BANKING	EMI payment 3/24	2026-05-23 14:25:12.426	2026-05-23 14:26:08.691
cmpifxfia001e5a2uze5xvgas	cmpifu2er000w5a2uhuo981ta	EMI Payment: Money View	8081.00	EMI	2026-01-05	NET_BANKING	EMI payment 4/24	2026-05-23 14:25:13.665	2026-05-23 14:26:16.974
cmpifxfyg001g5a2uamlr3d5j	cmpifu2er000w5a2uhuo981ta	EMI Payment: Money View	8081.00	EMI	2026-05-05	NET_BANKING	EMI payment 5/24	2026-05-23 14:25:14.248	2026-05-23 14:26:24.219
cmpifxgvm001i5a2u5mocfzmy	cmpifu2er000w5a2uhuo981ta	EMI Payment: Money View	8081.00	EMI	2025-12-05	NET_BANKING	EMI payment 6/24	2026-05-23 14:25:15.442	2026-05-23 14:26:31.509
\.


--
-- Data for Name: incomes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.incomes (id, "userId", source, amount, type, date, "createdAt", "updatedAt") FROM stdin;
cmpifumnk00105a2ub74xn6pl	cmpifu2er000w5a2uhuo981ta	Salary	95000.00	RECURRING	2026-05-01	2026-05-23 14:23:02.96	2026-05-23 14:23:11.276
\.


--
-- Data for Name: lenders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.lenders (id, "userId", name, principal, rate, emi, tenure, "paidCount", "dueDate", "startDate", notes, "createdAt", "updatedAt") FROM stdin;
cmpifxb7500145a2uu0nuri4j	cmpifu2er000w5a2uhuo981ta	Money View	150000.00	26.00	8081.00	24	6	5	2025-12-05	\N	2026-05-23 14:25:08.082	2026-05-23 14:25:15.442
\.


--
-- Data for Name: p2p_loans; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.p2p_loans (id, "userId", category, name, mobile, amount, date, "returnDate", "loanType", rate, "rateType", status, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: p2p_repayments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.p2p_repayments (id, "loanId", amount, date, "createdAt") FROM stdin;
\.


--
-- Data for Name: savings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.savings (id, "userId", name, amount, frequency, type, total, "paidCount", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, email, name, "passwordHash", role, "refreshToken", "createdAt", "updatedAt") FROM stdin;
cmpifbgad0000hsyd1l51o1an	demo@debtfree.app	Demo User	$2a$12$OIe6w5TdkLDmkEKW5LwEbOV6j7MFveKkpQDrfe6rVaN1fx3DpFADW	USER	$2a$10$ivQdP6F11chFe4AFf7/2PO.znquyrtSEzVQ.4TUC0SVbe7sGgU.LO	2026-05-23 14:08:08.243	2026-05-23 16:50:48.389
cmpifu2er000w5a2uhuo981ta	satpalsingh1274@gmail.com	Satpal Singh	$2a$12$qkf2bB44zuonCNnKFyLVJ.SLmmbosd9KHbZeXTEFDUmEKUBgOfuPq	USER	$2a$10$PJJ6cz8g9Vc4ouamClZK0ehxSmwZLkKg/9Wj65BlPJLFRT1EeIwxO	2026-05-23 14:22:36.723	2026-05-23 17:45:26.673
\.


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- Name: credit_cards credit_cards_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.credit_cards
    ADD CONSTRAINT credit_cards_pkey PRIMARY KEY (id);


--
-- Name: expenses expenses_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT expenses_pkey PRIMARY KEY (id);


--
-- Name: incomes incomes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.incomes
    ADD CONSTRAINT incomes_pkey PRIMARY KEY (id);


--
-- Name: lenders lenders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lenders
    ADD CONSTRAINT lenders_pkey PRIMARY KEY (id);


--
-- Name: p2p_loans p2p_loans_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.p2p_loans
    ADD CONSTRAINT p2p_loans_pkey PRIMARY KEY (id);


--
-- Name: p2p_repayments p2p_repayments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.p2p_repayments
    ADD CONSTRAINT p2p_repayments_pkey PRIMARY KEY (id);


--
-- Name: savings savings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.savings
    ADD CONSTRAINT savings_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: audit_logs_createdAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "audit_logs_createdAt_idx" ON public.audit_logs USING btree ("createdAt");


--
-- Name: audit_logs_userId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "audit_logs_userId_idx" ON public.audit_logs USING btree ("userId");


--
-- Name: credit_cards_userId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "credit_cards_userId_idx" ON public.credit_cards USING btree ("userId");


--
-- Name: expenses_category_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX expenses_category_idx ON public.expenses USING btree (category);


--
-- Name: expenses_date_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX expenses_date_idx ON public.expenses USING btree (date);


--
-- Name: expenses_userId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "expenses_userId_idx" ON public.expenses USING btree ("userId");


--
-- Name: incomes_date_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX incomes_date_idx ON public.incomes USING btree (date);


--
-- Name: incomes_userId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "incomes_userId_idx" ON public.incomes USING btree ("userId");


--
-- Name: lenders_userId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "lenders_userId_idx" ON public.lenders USING btree ("userId");


--
-- Name: p2p_loans_status_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX p2p_loans_status_idx ON public.p2p_loans USING btree (status);


--
-- Name: p2p_loans_userId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "p2p_loans_userId_idx" ON public.p2p_loans USING btree ("userId");


--
-- Name: p2p_repayments_loanId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "p2p_repayments_loanId_idx" ON public.p2p_repayments USING btree ("loanId");


--
-- Name: savings_userId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "savings_userId_idx" ON public.savings USING btree ("userId");


--
-- Name: users_email_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX users_email_key ON public.users USING btree (email);


--
-- Name: audit_logs audit_logs_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT "audit_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: credit_cards credit_cards_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.credit_cards
    ADD CONSTRAINT "credit_cards_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: expenses expenses_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT "expenses_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: incomes incomes_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.incomes
    ADD CONSTRAINT "incomes_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: lenders lenders_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lenders
    ADD CONSTRAINT "lenders_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: p2p_loans p2p_loans_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.p2p_loans
    ADD CONSTRAINT "p2p_loans_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: p2p_repayments p2p_repayments_loanId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.p2p_repayments
    ADD CONSTRAINT "p2p_repayments_loanId_fkey" FOREIGN KEY ("loanId") REFERENCES public.p2p_loans(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: savings savings_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.savings
    ADD CONSTRAINT "savings_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict 9LpjE6bX7XaaU2zAr4Ric5gaiW13WkoKdXeB30pKkHD9u3FraNaJC7lkA0jLjFp

