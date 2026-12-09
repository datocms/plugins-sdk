import { test } from 'fuzzyjs';

/**
 * How well an option matches the search term of the user. A higher rank is a
 * better match. The case is not important.
 */
export const SearchRank = {
  /** The option does not match */
  None: 0,
  /** The letters of the term are in the label in the same order */
  Fuzzy: 1,
  /** A keyword of the option contains the term */
  Keyword: 2,
  /** The label contains the term */
  Contains: 3,
  /** A word of the label starts with the term */
  WordStart: 4,
  /** The label starts with the term. An empty term gives this rank. */
  Start: 5,
} as const;

export type SearchRank = (typeof SearchRank)[keyof typeof SearchRank];

// A letter or a digit: the start of a word comes after another character
const WORD_CHARACTER = /[\p{L}\p{N}]/u;

function labelRank(lowerCaseTerm: string, lowerCaseLabel: string) {
  let rank: SearchRank = SearchRank.None;
  let index = lowerCaseLabel.indexOf(lowerCaseTerm);

  while (index !== -1) {
    if (index === 0) {
      return SearchRank.Start;
    }

    if (!WORD_CHARACTER.test(lowerCaseLabel[index - 1])) {
      rank = SearchRank.WordStart;
    } else if (rank === SearchRank.None) {
      rank = SearchRank.Contains;
    }

    index = lowerCaseLabel.indexOf(lowerCaseTerm, index + 1);
  }

  return rank;
}

/**
 * Gives the rank of an option for the search term of the user: see
 * `SearchRank`. A list shows the options with a rank above
 * `SearchRank.None`, and the best rank gets the highlight.
 */
export function searchRank(
  term: string,
  label: string,
  keywords?: readonly string[],
): SearchRank {
  if (!term) {
    return SearchRank.Start;
  }

  const lowerCaseTerm = term.toLowerCase();
  const rank = labelRank(lowerCaseTerm, label.toLowerCase());

  if (rank !== SearchRank.None) {
    return rank;
  }

  if (
    keywords?.some((keyword) => keyword.toLowerCase().includes(lowerCaseTerm))
  ) {
    return SearchRank.Keyword;
  }

  return test(term, label) ? SearchRank.Fuzzy : SearchRank.None;
}
