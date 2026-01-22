import type { Strategy } from "../core/runner";
import { homePageLinksStrategy } from "./homePageLinks";
import { resourceGroupLinksStrategy } from "./resourceGroupLinks";
import { resourceTitleStrategy } from "./resourceTitle";

export const strategies: Strategy[] = [
  resourceTitleStrategy,
  homePageLinksStrategy,
  resourceGroupLinksStrategy,
];
