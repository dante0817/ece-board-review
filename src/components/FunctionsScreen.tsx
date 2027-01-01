import React from 'react';
import { ALGEBRA_REFERENCE_CONTENT } from '../data/algebraReferenceContent';
import { ReferenceInformedTopicScreen } from './math/ReferenceInformedTopicScreen';

const firstPassQuestionGroups = [
  ['q-func-1', 'q-func-32', 'q-func-16', 'q-func-31', 'q-func-52'], // Function definition
  ['q-func-2', 'q-func-33', 'q-func-34', 'q-func-35', 'q-func-53'], // Evaluation
  ['q-func-11', 'q-func-17', 'q-func-54', 'q-func-55', 'q-func-56'], // Line slope
  ['q-func-12', 'q-func-13', 'q-func-18', 'q-func-57', 'q-func-58'], // Line equations and relationships
  ['q-func-3', 'q-func-19', 'q-func-9', 'q-func-59', 'q-func-60'], // Domain
  ['q-func-20', 'q-func-21', 'q-func-22', 'q-func-61', 'q-func-62'], // Range
  ['q-func-10', 'q-func-23', 'q-func-46', 'q-func-49', 'q-func-48'], // Piecewise functions
  ['q-func-25', 'q-func-27', 'q-func-26', 'q-func-15', 'q-func-14'], // Graph transformations
  ['q-func-36', 'q-func-38', 'q-func-37', 'q-func-63', 'q-func-64'], // Function arithmetic
  ['q-func-7', 'q-func-39', 'q-func-28', 'q-func-4', 'q-func-65'], // Composition
  ['q-func-8', 'q-func-40', 'q-func-66', 'q-func-67', 'q-func-68'], // Inverse functions
  ['q-func-42', 'q-func-41', 'q-func-43', 'q-func-45', 'q-func-44'], // ECE applications
] as const;

export const FunctionsScreen: React.FC = () => (
  <ReferenceInformedTopicScreen
    content={ALGEBRA_REFERENCE_CONTENT['top-functions']}
    iconLabel="f(x)"
    firstPassQuestionGroups={firstPassQuestionGroups}
  />
);
