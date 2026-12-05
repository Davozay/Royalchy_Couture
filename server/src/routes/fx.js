import { Router } from 'express';
import { getRates } from '../utils/fx.js';

const router = Router();

// Public: conversion rates vs NGN for shopfront display.
router.get('/', async (req, res) => {
  try {
    res.json(await getRates());
  } catch {
    res.status(500).json({ message: 'Could not load exchange rates.' });
  }
});

export default router;
