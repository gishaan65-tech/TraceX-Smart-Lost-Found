import { locations } from './dummyData';

/**
 * AI Matching Engine for TraceX
 * Computes similarity scores between lost and found items
 * using category, location, time, description keywords, and tags.
 */

// Category match: exact match = 40 pts, same group = 20 pts
function categoryScore(a, b) {
  if (a === b) return 40;
  const groups = {
    electronics: ['phone', 'laptop', 'headphones', 'charger'],
    accessories: ['wallet', 'keys', 'watch', 'glasses', 'jewelry'],
    personal: ['bag', 'clothing', 'bottle', 'book', 'id-card'],
  };
  for (const items of Object.values(groups)) {
    if (items.includes(a) && items.includes(b)) return 20;
  }
  return 0;
}

// Location proximity: same location = 25 pts, nearby = 15 pts
function locationScore(locA, locB) {
  if (locA === locB) return 25;
  const a = locations.find(l => l.id === locA);
  const b = locations.find(l => l.id === locB);
  if (!a || !b) return 0;
  const dist = Math.sqrt(
    Math.pow((a.lat - b.lat) * 111000, 2) +
    Math.pow((a.lng - b.lng) * 111000 * Math.cos(a.lat * Math.PI / 180), 2)
  );
  if (dist < 100) return 20;
  if (dist < 300) return 15;
  if (dist < 500) return 10;
  return 0;
}

// Time proximity: same day = 15 pts, 1 day = 10 pts, 2 days = 5 pts
function timeScore(dateA, dateB) {
  const a = new Date(dateA);
  const b = new Date(dateB);
  const diffDays = Math.abs((a - b) / (1000 * 60 * 60 * 24));
  if (diffDays < 1) return 15;
  if (diffDays < 2) return 12;
  if (diffDays < 3) return 10;
  if (diffDays < 5) return 5;
  return 0;
}

// Keyword similarity from description + tags
function keywordScore(itemA, itemB) {
  const wordsA = new Set(
    [...(itemA.description || '').toLowerCase().split(/\W+/),
     ...(itemA.tags || []).map(t => t.toLowerCase())]
    .filter(w => w.length > 2)
  );
  const wordsB = new Set(
    [...(itemB.description || '').toLowerCase().split(/\W+/),
     ...(itemB.tags || []).map(t => t.toLowerCase())]
    .filter(w => w.length > 2)
  );
  const intersection = [...wordsA].filter(w => wordsB.has(w));
  const union = new Set([...wordsA, ...wordsB]);
  if (union.size === 0) return 0;
  const jaccard = intersection.length / union.size;
  return Math.round(jaccard * 20);
}

// Image similarity placeholder (hash-based mock)
function imageScore(imgA, imgB) {
  if (!imgA || !imgB) return 0;
  // Placeholder: in production, use perceptual hashing or ML embeddings
  return Math.floor(Math.random() * 10) + 5;
}

/**
 * Compute match score between a lost item and a found item
 * Returns score (0-100) and reasons array
 */
export function computeMatchScore(lostItem, foundItem) {
  if (lostItem.type === foundItem.type) return { score: 0, reasons: [] };
  if (lostItem.status === 'resolved' || foundItem.status === 'resolved') return { score: 0, reasons: [] };

  const reasons = [];
  let total = 0;

  const catS = categoryScore(lostItem.category, foundItem.category);
  if (catS > 0) {
    total += catS;
    reasons.push(catS >= 40 ? 'Same category' : 'Similar category');
  }

  const locS = locationScore(lostItem.location, foundItem.location);
  if (locS > 0) {
    total += locS;
    reasons.push(locS >= 25 ? 'Same location' : 'Nearby location');
  }

  const timeS = timeScore(lostItem.date, foundItem.date);
  if (timeS > 0) {
    total += timeS;
    reasons.push(timeS >= 15 ? 'Same day' : 'Close timeframe');
  }

  const kwS = keywordScore(lostItem, foundItem);
  if (kwS > 0) {
    total += kwS;
    reasons.push('Matching keywords');
  }

  const imgS = imageScore(lostItem.image, foundItem.image);
  if (imgS > 0) {
    total += imgS;
    reasons.push('Visual similarity');
  }

  return { score: Math.min(total, 100), reasons };
}

/**
 * Find all matches for a given item, sorted by score
 */
export function findMatches(targetItem, allItems, minScore = 15) {
  const oppositeType = targetItem.type === 'lost' ? 'found' : 'lost';
  const candidates = allItems.filter(item =>
    item.type === oppositeType && item.status === 'active'
  );

  const matches = candidates
    .map(candidate => {
      const { score, reasons } = computeMatchScore(
        targetItem.type === 'lost' ? targetItem : candidate,
        targetItem.type === 'found' ? targetItem : candidate
      );
      return { item: candidate, score, reasons };
    })
    .filter(m => m.score >= minScore)
    .sort((a, b) => b.score - a.score);

  return matches;
}

/**
 * Compute scam probability score (0-100)
 * Heuristic: new accounts, vague descriptions, no images get higher scores
 */
export function computeScamScore(item, user) {
  let risk = 0;
  if (!item.description || item.description.length < 20) risk += 25;
  if (!item.tags || item.tags.length === 0) risk += 15;
  if (!item.image) risk += 10;
  if (!item.location) risk += 15;
  if (user) {
    const daysSinceJoin = Math.floor(
      (Date.now() - new Date(user.joinedAt).getTime()) / (1000 * 60 * 60 * 24)
    );
    if (daysSinceJoin < 7) risk += 20;
    else if (daysSinceJoin < 30) risk += 10;
  }
  return Math.min(risk, 100);
}

/**
 * Generate a 6-digit verification code
 */
export function generateVerificationCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}
