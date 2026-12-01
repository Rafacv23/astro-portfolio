# Rafa Canosa Personal Portfolio

![Website Screenshot](https://i.imgur.com/0xV8mEe.png)

![Website Performance](https://i.imgur.com/rNR9K1Z.png)

Hy! My name is Rafa Canosa. A frontend developer.

Welcome to my personal portfolio website! This project serves as a showcase of my work, skills, and experiences. Here's a brief overview of what you'll find:

# Table of Contents

1. [Technologies](#technologies)
2. [Language](#language)
3. [My Profile](#my-profile)
4. [Live](#live)

## Technologies

- **Astro:** This website is built using Astro, a modern static site generator for building faster websites.
- **Tailwind CSS:** The design and styling of the website are powered by Tailwind CSS, a utility-first CSS framework.

## Language

This website is available in both English and Spanish to cater to a wider audience.

## Contact form

The form posts to `POST /api/contact`, which sends the message through [Resend](https://resend.com) from `contact@rafacanosa.dev` with `reply-to` set to the visitor.

1. In Resend, go to **Domains → Add domain**, add `rafacanosa.dev`, and create the DNS records it shows (SPF, DKIM, and optionally DMARC) at your DNS provider. Wait until the domain shows **Verified**.
2. Create an API key under **API Keys** (sending access is enough).
3. In Vercel, open **Project → Settings → Environment Variables** and set `RESEND_API_KEY` and `CONTACT_TO_EMAIL` (the inbox that receives messages) for Production and Preview, then redeploy.
4. For local development, copy `.env.example` to `.env` and fill in the same values.

Run `pnpm test` for the validation tests.

---

## My Profile

You can check out the codebase on my [GitHub](https://github.com/Rafacv23) repository.

Also you can take a look to my [Linkedin Profile](https://www.linkedin.com/in/rafa-canosa-vallejo-6328a5194/).

## Live

You can visit my website. [Website url](https://rafa-canosa-portfolio.vercel.app/)!
