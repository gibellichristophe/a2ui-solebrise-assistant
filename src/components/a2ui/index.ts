/**
 * The Solébrise catalog with its React implementations, for the client MessageProcessor.
 * Same id and protocol version as the server catalog (src/lib/catalog), so the agent
 * and the renderer agree. One file per component in this folder.
 */
import { Catalog } from '@a2ui/web_core';
import { CATALOG_ID } from '@/lib/catalog/apis';
import { PROTOCOL_VERSION } from '@/lib/catalog/catalog';
import { Button } from './Button';
import { Card } from './Card';
import { Column } from './Column';
import { HeroBanner } from './HeroBanner';
import { HeroSplit } from './HeroSplit';
import { KeyFigure } from './KeyFigure';
import { Link } from './Link';
import { Message } from './Message';
import { Row } from './Row';
import { Tabs } from './Tabs';
import { Tag } from './Tag';
import { Text } from './Text';

export const REACT_COMPONENTS = [Column, Row, Text, KeyFigure, Card, Tag, Button, Tabs, Message, Link, HeroBanner, HeroSplit];

export function createReactCatalog() {
  return new Catalog(CATALOG_ID, PROTOCOL_VERSION, REACT_COMPONENTS, []);
}
