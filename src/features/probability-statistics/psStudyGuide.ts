import lessons from './psLessons.json';
import modules from './psModules.json';

const trapTitles:Record<string,readonly string[]>={
  PS01:[
    'Assuming a large sample removes selection bias','Using just one middle observation for an even sample',
    'Mixing sample and population variance','Leaving categories out of a relative-frequency table',
    'Assuming random selection repairs incomplete coverage','Treating category codes or missing observations as measurements',
    'Treating grouped midpoint estimates as exact','Automatically dropping a boxplot outlier',
    'Inferring causation from covariance','Confusing random sampling with random assignment',
  ],
  PS02:[
    'Confusing successive choices with independent events','Counting order when it does not matter',
    'Missing the symmetry of combinations','Subtracting overlapping restrictions twice',
    'Distinguishing identical objects in a count','Using a rotation count when reflections also match',
    'Using stars and bars with inventory limits','Assuming overlapping sets are disjoint',
    'Using pigeonhole reasoning for an exact count','Confusing choosing positions with arranging them',
  ],
  PS03:[
    'Ignoring overlap in the addition rule','Confusing independence and mutual exclusivity',
    'Treating a positive test as certainty','Ignoring common-cause failures in reliability',
    'Adding conditional probabilities without weights','Reversing the condition in Bayes’s rule',
    'Assuming redundant paths fail independently','Treating odds as probabilities',
    'Keeping denominators fixed after a draw without replacement','Treating a sample table as proof of independence',
  ],
  PS04:[
    'Expecting the mean to be a possible outcome','Using a binomial model for dependent trials',
    'Using a Poisson model without a suitable rate assumption','Reading a z-score as a probability',
    'Mixing the two geometric distribution conventions','Using binomial probabilities for substantial sampling without replacement',
    'Assuming constant hazard for aging components','Ignoring discrete mass at interval endpoints',
    'Dropping covariance without justification','Using a normal approximation for sparse binomial counts',
  ],
  PS05:[
    'Confusing standard error and standard deviation','Assigning probability to a fixed mean after computing an interval',
    'Ignoring outliers or nonnormality in a small t interval','Planning sample size with unrealistic variability or dependence',
    'Treating a sample size of 30 as a guarantee','Applying the Wald interval to sparse proportions',
    'Using an independent-groups interval for paired data','Checking raw samples instead of paired differences',
    'Pooling proportions in a confidence interval','Ignoring sampling design when planning a proportion estimate',
  ],
  PS06:[
    'Treating failure to reject as proof','Ignoring assumptions in a small-sample t test',
    'Interpreting the p-value as the probability of the null','Using the chi-square approximation with sparse cells',
    'Confusing statistical significance with practical importance','Using a normal test with too few expected successes or failures',
    'Applying a paired test to independent groups','Changing the sign convention within a paired test',
    'Ignoring independence and expected counts when pooling','Blaming one category for a goodness-of-fit rejection',
  ],
  PS07:[
    'Computing Pearson correlation with zero variance','Extrapolating beyond the observed predictors',
    'Confusing prediction intervals with mean-response intervals','Inferring causation from observational regression',
    'Ignoring curvature or influential points in a scatterplot','Minimizing errors along the wrong axis',
    'Treating a prediction as exact','Treating a significant slope as a complete diagnostic',
    'Using a high R² to dismiss residual problems','Treating a model coefficient as an intervention effect',
  ],
  PS08:[
    'Confusing repeated readings with replications','Interpreting ANOVA without checking the design',
    'Treating blocks as treatment levels','Reading main effects without checking interaction',
    'Counting repeated measurements as independent units','Using a global F test to identify the differing groups',
    'Treating a nonsignificant ANOVA as equivalence','Ignoring the additive-model assumption in block ANOVA',
    'Confusing an interaction coefficient and an interaction effect','Running unadjusted follow-up comparisons',
  ],
};

const byId=new Map(lessons.map(lesson=>[lesson.id,{
  moduleId:lesson.moduleId,
  title:trapTitles[lesson.moduleId]?.[Number(lesson.id.split('-')[1])-1],
  correction:lesson.guardrail,
}]));
const syllabusModules=new Set(modules.filter(module=>/^5[.][0-9]+$/.test(module.tos)).map(module=>module.id));

export function psMisconception(lessonId:string){
  const entry=byId.get(lessonId);
  return entry?.title?{title:entry.title,correction:entry.correction}:undefined;
}

export function psFormulaPriority(lessonId:string){
  const moduleId=byId.get(lessonId)?.moduleId;
  return moduleId!==undefined&&syllabusModules.has(moduleId);
}

export const PS_CHALLENGE_SETS = [
  {id:'ps-data-counting',title:'Data summaries and counting',seconds:90,description:'Means, spread, grouped data, permutations and combinations.',items:[
    ['PS01-02-P01','Add the four readings and divide by four. The arithmetic mean has the same units as the readings.'],
    ['PS01-03-P02','Add the four offsets and divide by four to calculate their arithmetic mean. Keep the result in mV.'],
    ['PS01-07-P01','Pair each value or class midpoint with its frequency. Divide the weighted sum by the sum of the frequencies.'],
    ['PS02-02-P02','Decide whether order matters before using a permutation function. Check the number of available choices and positions.'],
    ['PS02-03-P01','Use combinations when order does not matter. The counts for choosing r items and leaving r items out agree.'],
  ]},
  {id:'ps-probability-models',title:'Probability and distributions',seconds:150,description:'Conditional probability, Bayes, binomial and normal calculations, and sampling without replacement.',items:[
    ['PS03-02-P01','Identify the event in the condition. Check that its probability is the denominator when using conditional probability.'],
    ['PS03-06-P01','Write the direction of each condition before calculating. Include all paths to a positive result when finding its total probability.'],
    ['PS04-02-P01','Check the trial assumptions. Distinguish exactly a count from at most or at least that count before choosing a calculator function.'],
    ['PS04-04-P01','Subtract the population mean from the observation and divide by the population standard deviation. The z-score is unitless and is positive for an observation above the mean.'],
    ['PS04-06-P01','Check whether items are replaced. For a hypergeometric calculation, count the feasible selections before dividing by the total count.'],
  ]},
  {id:'ps-inference-design',title:'Inference, regression, and design',seconds:240,description:'Standard errors, confidence intervals, hypothesis tests, residuals, and one-way ANOVA.',items:[
    ['PS05-01-P01','Keep √n together in the denominator when computing the standard error of a mean.'],
    ['PS05-02-P01','Compute the margin of error separately, then subtract and add it to the estimate. Check that the endpoints use the same units.'],
    ['PS06-01-P01','Write the null and alternative before choosing the rejection rule. Use the sign or tails specified by the alternative.'],
    ['PS07-03-P01','Evaluate the fitted value before computing a residual. Use observed minus fitted and keep its sign.'],
    ['PS08-06-P01','Subtract the number of groups from the total number of independent readings to find the residual degrees of freedom.'],
  ]},
] satisfies readonly {id:string;title:string;seconds:number;description:string;items:readonly (readonly [string,string])[]}[];
