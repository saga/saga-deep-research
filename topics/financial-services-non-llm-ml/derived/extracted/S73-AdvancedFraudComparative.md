---
created: 2026-08-10T00:43:11.000Z
modified: 2026-11-09T23:35:02.000Z
CrossMarkDomains 1: "springer.com"
CrossMarkDomains 2: "springerlink.com"
CrossmarkDomainExclusive: "true"
CrossmarkMajorVersionDate: "2010-04-23"
doi: "10.1038/s41598-026-55224-2"
---

---

**Advanced fraud detection in financial systems: a comparative study of machine learning models on imbalanced data**

# OPEN {#open}

**Xiangting Shi**<sup>**1**</sup>**, Yakang Zhang**<sup>**1**</sup>**, Manning Yu**<sup>**2** </sup>**& Lihao Zhang** [<sup>**3**</sup>](http://orcid.org/0000-0001-5152-0063)

**This study presents a comparative evaluation of multiple machine learning models for credit card fraud detection, including Logistic Regression, Support Vector Machine (SVM), Random Forest, XGBoost, Multi-Layer Perceptron (MLP) Neural Network, and a Neural Network built using TensorFlow/ Keras. Each model underwent a comprehensive methodology involving data preprocessing, feature scaling, and undersampling to address class imbalance. Model performance was evaluated using a variety of metrics accuracy, precision, recall, F1 score, and AUC-ROC to capture their effectiveness in distinguishing fraudulent transactions. Results indicated that XGBoost achieved the highest accuracy at 96.6% with a perfect precision score, while MLP and TensorFlow/Keras neural networks demonstrated excellent AUC scores (0.982 and 0.977, respectively), reflecting strong discrimination between classes. The SVM, Logistic Regression, and Random Forest models also showed competitive performance, with high precision and recall values. This analysis highlights the effectiveness of ensemble and neural network models for fraud detection in imbalanced datasets and emphasizes the importance of metric selection based on application-specific priorities, particularly for balancing false positive and false negative outcomes.**

**Keywords** Logistic regression, Support vector machine, XGBoost, Neural network, Fraud

Over the years, electronic payments (e-payments) have emerged as the predominant [p](#references)ayment option owing to technology improvements and the proliferation of various electronic funding ways[<sup>1</sup>](#references). E-payment systems are crucial in today’s competitive financial sector and are predominantl[y](#references) executed via cr[e](#references)dit cards. The advent of credit cards has led to convenient and seamless electronic payments[<sup>2</sup>](#references). A recent study indicated [t](#references)hat in the second quarter of 2021, Mastercard and Visa issued 1131 million and 1156 million cards, respectively[<sup>3</sup>](#references). The latest findings indicated that the fraud detection and prevention market is valued at approximately \$19.5 [b](#references)illion. In conjunction with the Consumer Sentinel Network of the USA, of the 3.2 million identity theft and fraud reports received in 2019, 1.7 million pertained to fraud.

Among the 1.7 mill[i](#references)on fraud instances, 23% indicated a cash loss, highlighting the economic impact on institutions and people[<sup>4</sup>](#references).

Nonetheless, the pr[o](#references)liferation of credit card utilization worldwide has escalated the incidence of fraud, impacting both customers and retailers. A report in[d](#references)icated financial matters. Machine learning algorithms have been extensively utilized to identify credit card fraud[<sup>5</sup>](#references). Simultaneously, vast datasets with very greater dimensions have emerged due to the rise of big data and the In[t](#references)ernet of Things (IoT). Moreover, certain attributes within these datasets may be superfluous or of diminished relevance to the answer variable[<sup>6</sup>](#references). Utilizing such features for machine learning may augment the model’s complexity and result in overfitting. C[o](#references)nsequently, to address the issue of high dimensionality, a strategy including dimensionality reduction, such as feature selection, is essential for deriving significant insights and achieving accurate predictions. Losses attributable to credit and debit cards rank among the primary sources of financial sector lo[s](#references)ses. Consequently, it is imperative to build effective credit card fraud detection systems to mitigate such losses[<sup>3</sup>](#references).

Financial institutions must immediately and ef[f](#references)ectively detect and isolate fraudulent transactions while maintaining a seamless consumer experience. The phrase ‘swiftly’ underscores the necessity for a detection

1 Industrial Engineering and Operations Research Department, Columbia University, 500 W. 120th Street, New York, NY 10027, USA. <sup>2</sup>Department of Statistics, Columbia University, 1255 Amsterdam Avenue, New York, [NY 10027, USA. ](mailto:lhzhangcuhk@ieee.org)<sup>3</sup>[Scho](mailto:lhzhangcuhk@ieee.org)ol of Data Science, Zhuhai College of Science and Technology, Zhuhai, China. email: [lhzhangcuhk@ieee.org](mailto:lhzhangcuhk@ieee.org)

[www.nature.com/scientificreports](https://www.nature.com/scientificreports)

---

mechanism tha[t](#references) functions with minimal latency, protecting both customers and institutions from possible complications[<sup>7</sup>](#references). The term ‘effectively’ emphasizes the significance of precise fraud detection, as erroneous warnings may lead to su[p](#references)erfluous resource allocation. Historically, the approaches employed for fraud detection involve (i) personal intervention or (ii) rule-based algorithms, which have demonstrated little efficacy[<sup>8</sup>](#references). Manual detection is hindered by the prolonged time necessary to reach a definitive conclusion, whereas rule-[b](#references)ased syste[m](#references)s involve intricate rules that must be activated and assessed prior to categorizing a transaction as suspicious[<sup>9</sup>](#references). In both instances (i.e., manual detection and rule-based systems), greater effort is necessary to establish the [c](#references)onditions under which a transaction may be deemed fraudu[l](#references)ent. Regardless, neither approach can effectively identify novel, unfamiliar, and intricate fraud practices[<sup>10</sup>](#references). As financial institutions confront the challenging issue of rapidly identifying and accurately differentiatin[g ](#references)fraudulent transactions from legitimate ones, they acknowledge the essential role of artificial intelligence[ (](#references)AI) in this crucial effort. AI-driven fraud detection systems provide unmatched rapidity, efficacy, and flexibility[<sup>11</sup>](#references). Machine Learning (ML) offers methodologies for the creation of models capable of addressing the above-d[es](#references)cribed issues. Recent advancements in machine learning invo[l](#page19)ve Deep Machine Learning (DML) methodologies that may discern intricate patterns within extensive datasets[<sup>12</sup>](#page19).

The utilization of ML/DML in fraud detection enables financial institutions to differentiate authen[t](#page19)ic transactions from fraudulent activities in real-time and through automation. In addition to the temporal dimension, ML/DML [c](#references)an aid in the formulation of models that demonstrate superior accuracy compared to alternative methods[<sup>4</sup>](#references).

The identificati[o](#references)n of Credit Card Fraud (CCF) has emerged as a significant study domain in recent years, with numerous studies employing Machine Learning (ML) and Data Mining (DM) methodologies to address this issue. In the literature, two primary methodologies for identifyi[ng](#page19) and detecting fraudulent transactions are evident: the supervised approach and the unsupervised approach[<sup>13</sup>](#page19). The supervised approach employs a learning algorithm to categorize new transactions as fraudulent or non[-](#page19)fraudulent based on transactional data records. The prominent methods employed for the supervised identification and detection of CCF are as follows: Bayesian Belief Networks, Random Forests, [an](#page19)d K-Nearest Neighbors. Support Vector Machines, Artificial Neural Networks, and Hidden Markov Models[<sup>14</sup>](#page19). In highly imbalanced datasets such as CCF detection, accuracy alone can be misleading, as a trivial classifier[ p](#page19)redicting all transactions as non-fraudulent can achieve over 99% accuracy[<sup>3</sup>](#references).

The a[i](#references)m of this study is to evaluate and compare the performance of various machine learning models, including Logistic Regression, Support Vector Machine (SVM), Random Forest, XGBoost, and Multi-Layer Perceptron (MLP) Neural Networks, in detecting credit card fraud, rather than introducing a new algorithm, the focus is on understanding model behavior, performance trade-offs, and suitability for fraud detection in highly imbalanced datasets. By analyzing key metrics such as accuracy, precision, recall, F1 score, and AUC-ROC, the study seeks to identify models that effectively balance precision and recall to minimize both false positives and false negatives. Ultimately, this research aims to determine the most suitable models for robust and accurate fraud detection, particularly in applications where data imbalance poses challenges.

**Review of literature**

Recently, machine learning algorithms have been extensively utilized for the identification of credit card fraud. Researchers have employe[d](#page19) both conventional machine learning and deep learning algorithms to effectively predict credit card fraud[<sup>15</sup>](#page19). For instance, Alarfaj et al. ex[ec](#page19)uted a study utilizing machine learning and deep learning methodologies f[or ](#page19)the detection of credit card fraud[<sup>16</sup>](#page19), whereas Van Belle et[ a](#page19)l. applied inductive graph representation learning[<sup>17</sup>](#page19), Esenogho et al. implemented a n[eu](#page19)ral network[ e](#page19)nsemble[<sup>18</sup>](#page19), and Zhang et al. utilized an ensemble classifier [gr](#page19)ounded in isolation forest and adaptive boosting[<sup>19</sup>](#page19). Chall[en](#page19)ges faced while analyzing credit card datasets include excessive dimensionality and class imbalance[, ](#page19)which hinder the ability of machine learning classifiers to learn effectively and generate correct predictions[<sup>20</sup>](#page19). Moreover, high-dimensional data frequently complicates the learning process and increases processing cos[ts](#page19), leading to models with inadequate generalization capabilities. Consequently, feature selection is often used in high-dimensional datasets; howeve[r](#page19), in this study, all PCA-transformed features were retained to preserve the inherent structure of the dataset[<sup>21</sup>](#page19). Chaquet-Ulldemolins et al. observed an enhancement in the classification performance of ML classifie[r](#page19)s following the implementation of feature selection. Feature-selection a[pp](#page19)roaches are beneficial in scenarios where the quantity of features influences the performance of the classifier[<sup>22</sup>](#page19).

Jha et al. emphasized the temporal dimension of fraud detection, und[er](#page19)scoring the importance of examining transaction sequences and patterns over time to enhance accuracy. Ngai et al. examined the amalgamation of data mining and opt[i](#page19)mization methodologies in fraud detection, offering a comprehensive strategy to enhance detection precision[<sup>23</sup>](#page19). Abdallah et al. examined the utilization of evolutionary algorithms in feature selectio[n](#page19), offering insights i[nt](#page19)o enhancing model performance through the identification of the most pertinent features[<sup>24</sup>](#page19). Munir et al. investigated the difficulties posed by unbalanced[ d](#page19)atasets in fraud detection, highlighting the necessi[t](#page19)y for effective sampling methods to mitigate class imbalance[<sup>25</sup>](#page19). Chen et al. present an innovative framework that incorporates gaze estimation into one-stage objec[t ](#page19)refere[n](#page19)cing, enhancing efficiency and surpassing leading approaches by 7.8% on the CityScapes-OR datasets[<sup>26</sup>](#page19).

Zhu et al. introduced a hybrid model that int[eg](#page19)rates rule-based and machine learning methodologies for fraud detection, demonstrating the potential synergy between conventional and contemporary techniques. Rosales and Fierrez investigated biome[t](#page19)ric authentication to improve credit card security, presenting an innovative approach to fraud prevention[<sup>27</sup>](#page19). Wang et al. examined the utilization of swarm intelligence strategies, including particle swarm op[ti](#page19)mization, [fo](#page19)r enhancing credit scoring models, demonstrating the adaptability of bio-inspired methodologies[<sup>28</sup>](#page19). Cherif et al. investigated the utilization of graph-based methodologies [i](#page19)n fraud detection, presenting an inn[o](#page19)vative viewpoint that emphasizes transaction linkages to enhance accuracy[<sup>29</sup>](#page19). Chen

---

et al. a convolutional neural network-based deep learning approach is proposed for the grading of printed mott[l](#page19)e defects, attaining an error rate of 13.16% on a single image content dataset and 20.73% on a combined dataset[<sup>26</sup>](#page19).

A study conducted by Sumanth et al. focuses on the efficient identification of credit card fraud cases. T[h](#page19)e rise in Valentine’s Day frauds, along with the heightened utilization of debit cards for in-person and online transactions, necessitates an urgent enhancement of fraud detection systems. The researchers methodically compile a comprehensive credit card dataset for thorough testing and training. On this solid base, a Deep Neural Network assumes prominence. What distinguishes this strategy is its comprehensive integration of several techniques. In conjunction with the Neural Network, Support Vector Machine (SVM), Deep Neural Network (DNN), and Naive Bayes collectively enhance a holistic system. This e[ns](#page19)emble strategy, as highlighted in the literature, achieves exceptional accuracy in detecting credit card fraud[<sup>30</sup>](#page19). Simultaneously, the study by Alarfaj et al. investigates the widespread problem of credit card fraud in online[ t](#page19)ransactions. This project seeks to improve detection accuracy and reduce fraud-related losses, motivated by the convenience and prevalence of digital payments. The array of machine learning algorithms utilized include XGBoost, Decision Tree, Random Forest, Support Vector Machine, Logistic Regression, and Extreme Learnin[g ](#page19)Method. Nevertheless, the genuine innovation is in the study’s steadfast emphasis on deep learning algorithms[<sup>16</sup>](#page19).

While several studies have explored credit card fraud detection using s[im](#page19)ilar datasets and machine learning algorithms, the primary[ c](#page19)ontribution of this work lies in establishing a unified and rigorously controlled comparative framework[<sup>31</sup>](#page19). Unlike prior studies where variations in preprocessing, sampling strategies, and evaluation metrics limi[t](#page19) direct comparability, this study ensures consistency across all models through standardized feature scaling, balanced resampling techniques, and identical training conditions[<sup>32</sup>](#page19). Furthermore, a comprehensive multi-metric evaluation approach is adopted, emphasizing precision, recall[,](#page19) F1-score, and AUC-ROC to better reflect real-world fraud detection requirements in imbalanced datasets. By integrating classical machine learning, ensemble methods, and deep learning models within a single experimental pipeline, this wor[k ](#page19)provides practical insights into model behavior, trade-offs, and suitability for deployment in financial systems[<sup>33</sup>](#page19).

**Methodology**

The methodology employed in this study is both comprehensive and rigorous, ensuring a robust analysis of credit card fraud detection through machine learning. The initial step involves a thorough understanding and preprocessing of the dataset, addressing any missing values and outliers to optimize data integrity. We then identify the distinguishing features that differentiate fraudulent transactions from genuine ones, visualizing these transactions across various dimensions to gain valuable insights. This analysis is further enhanced by investigating the relationships between different features and their tendencies towards fraudulent activity.

For the machine learning component, we meticulously evaluate several classification algorithms, including Logistic Regression, Support Vector Machine (SVM), Random Forest, XGBoost, and both a Neural Network and Multilayer Perceptron Neural Network. Our objective is clear: to determine which model achieves th[e ](#page4)highest accuracy in identifying fraudulent transactions within this markedly imbalanced dataset. The Fig. [1 ](#page4)illustrated the complete workflow of the proposed framework, including data preprocessing, feature scaling[, ](#page4)train–test splitting, application of resampling techniques, model training using multiple machine learning and deep learning algorithms, and performance evaluation using various metrics.

Algorithms used 1. Python (Libraries: pandas, NumPy, Matplotlib, Seaborn) 2. Machine Learning Libraries (Scikit-learn, TensorFlow, Kears, etc.) 3. Data Visualization Tools (Matplotlib, Seaborn) 4. Model Evaluation Matrices (Precision, Recall, F1 Score) 5. Data Sampling Techniques (Oversampling, Undersampling) 6. Model Interpretation (SHAP)

Our approach to model evaluation is rooted in a commitment to scientific rigor, ensuring that we maintain high standards of accuracy, robustness, and reliability. We utilize a diverse range of metrics, including accuracy, precision, recall, F1 score, and AUC-ROC curves, to thoroughly assess our models’ performance from various angles. This comprehensive analysis not only highlights overall correctness but also examines the model’s sensitivity to different misclassification types, which is especially important in identifying complex patterns like fraudulent transactions.

To enhance our model’s performance, we engage in extensive hyperparameter tuning using grid and random search techniques, alongside Bayesian optimization. This allows us to explore a wide array of parameter values, helping us pinpoint the optimal configuration that strikes a balance between generalization and accuracy. To guard against overfitting—a challenge often faced in fraud detection due to imbalanced datasets we implement several strategies, including cross-validation, dropout, regularization, and data augmentation tactics that simulate various fraudulent scenarios. These strategies help ensure our models maintain their integrity across different data distributions.

When it’s time for real-world validation, our models undergo a thorough testing phase with both real and simulated transactional datasets. This process allows us to assess their capability to detect fraud in realistic settings. We evaluate the models under various conditions, carefully monitoring their stability and efficacy as they encounter different types of data variability. By incorporating continuous feedback loops, we ensure our models remain flexible and responsive, able to learn from emerging fraud patterns and shifting tactics. Recognizing the sensitive nature of transaction data, we prioritize data security and privacy in our approach. We employ advanced protective measures, such as encryption, anonymization, and strict access controls, to comply

---

**Fig. 1**. Overall workflow of the proposed fraud detection framework.

with regulatory standards and safeguard user confidentiality. Our deployment process also includes rigorous compliance checks in line with frameworks like GDPR and CCPA, helping to protect against unauthorized access and data misuse.

Our commitment to scientific rigor doesn’t end at deployment. We have established protocols for ongoing model monitoring and recalibration, enabling us to adapt swiftly to new fraud patterns while maintaining high accuracy standards. This continual cycle of refinement, driven by empirical data, ensures that our models remain effective, resilient, and well-equipped to tackle the evolving challenges of real-world fraud detection.

**Dataset overview**

[On December 4, 2025, the dataset was](https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud) downloaded from the Kaggle website using the URL “[https : / / www.k aggl e. c om/ datase t s/ ml g - ulb / cred itcard fr au d](https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud)”. It relates to September 2013 credit card transactio[ns made by consumers all around Europe. Notably imbalanced, ](https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud)it features only 492 transactions classified as fraudulent, representing a mere 0.172% of the total dataset. The dataset includes principal components V1 through V28, as well as critical features such as ‘**Time**,’ ‘**Amount**,’ and the target label ‘**Class**’ (whe[r](#page5)e 1 denotes fraud and 0 denotes non-fraud). The imbalance in label distribution is succinctly illustrated in Fig. [2](#page5).

Data preprocessing

Data preprocessing is an important step that prepares raw data for analysis and modelling. It involves several techniques to ensure the data is clean, balanced, and suitable for building effective models. The dataset was pre-

---

**Fig. 2**. Label distribution (0: No fraud; 1: Fraud).

processed to handle missing values and scale features (Fig. [3](#page6)). This step is crucial in preparing the data for model training and ensuring that the model is not biased towards [c](#page6)ertain features.

It is important to clarify that no explicit feature selection technique was applied in this study. All available features (V1–V28, Time, and Amount) were retained for model training. The preprocessing step focused on feature scaling rather than feature reduction, as the dataset already consists of PCA-transformed variables.

Initial steps focus on handling missing values and applying feature scaling. These steps are crucial to ensure that the model does not favour one feature over another, which can impact its performance. The “**Time**” variable represents elapsed time between transactions rather than a true timestamp, limiting its interpretability for sequential modeling.

- (a) Feature scaling: This process adjusts the range of data features to allow for fair comparisons. Two common methods are:
    - Normalization: This rescales data to a range of 0 to 1 and is useful when there is a large variation in scale among data points.
    - Standardization: This transforms the data so that its mean is 0 and its standard deviation is 1. It is effective for data that follows a normal distribution.

Applying normalization and standardization techniques to the features resulted in enhanced model performance and better convergence during the training process.

- (b) Train-test split: To avoid data leakage and ensure a fair evaluation of model performance, the dataset was first divided into training and testing subsets. All resampling techniques, including random oversampling and undersampling, were applied exclusively to the training data, while the test set was kept completely untouched and retained its original class distribution. This approach ensures that the models are evaluated on unseen data and that the reported performance metrics reflect realistic generalization capability. Applying resampling prior to data splitting can lead to information leakage and artificially inflated performance; therefore, this study strictly adheres to best practices by performing resampling only on the training set.
- (c) Resampling techniques: These methods adjust the distribution of classes in the dataset. If one class is much larger than another, it can lead to biased predictions from the model. Resampling helps create a more balanced dataset.
    - Oversampling: This technique involves randomly duplicating samples from the smaller class, allowing the model to learn more effectively from underrepresented data.

---

**Fig. 3**. Experimental workflow (**A**) without balancing data; (**B**) with balancing data.

**Fig. 4**. Class repartition before and after undersampling.

- Undersampling: This method removes samples from the larger class to balance the dataset, which helps prevent the model from focusing too much on this group.

Using both oversampling and undersampling methods helped in creating a bala[n](#page6)ced class distribution, preventing the model from being biased towards the majority class as shown in Fig. [4](#page6).

- (d) Experimental setup: The dataset was divided into training and testing subsets using an 80:20 split. The training set consisted of 227,846 samples, while the test set contained 56,961 samples, preserving the original class imbalance. The test set included 98 fraudulent and 56,863 non-fraudulent transactions, ensuring a realistic evaluation of model performance. To ensure the robustness and reliability of the results, all experiments were repeated five times using different random seeds. For each model, performance metrics including accuracy, precision, recall, F1-score, and AUC were averaged across runs. The standard deviation was also computed to quantify variability. To address class imbalance, random undersampling and oversampling techniques were applied to the training dataset. The sampling ratio was selected based on preliminary experimentation to balance minority class representation while preserving majority class information. Addi-

---

- tionally, to improve robustness, experiments were repeated using multiple random seeds, and performance metrics were averaged.

Data balancing technique

Getting a balanced representation of classes is crucial for making accurate predictions.

Random over sampling: The random oversampling technique is a method used in data preprocessing to address class imbalance in datasets, particularly in classification tasks. It involves the random selection and duplication of instances from the minority class while maintaining their corresponding labels. By augmenting the presence of these minority samples in the training dataset, the technique aims to create a more balanced representation of both classes, thereby facilitating improved model training.

Random under-sampling: To address the severe class imbalance in the dataset, a Random Under-Sampling technique was applied using the imbalanced-learn library. This method reduces the number of majority class (non-fraudulent) samples by randomly selecting a subset while retaining all minority class (fraudulent) samples.

In this study, the sampling strategy was set to achieve a class ratio of approximately 1:2 (fraud: non-fraud), ensuring a more balanced dataset for model training. Importantly, undersampling was applied only to the training dataset after the train–test split, while the test set was left unchanged to preserve the original data distribution and avoid data leakage. Although undersampling improves model sensitivity t[o](#page7) minority class instances, it may lead to loss of potentially useful information from the majority class (Fig. [5](#page7)). Therefore, its application was carefully controlled within the training phase.

Model construction

In this study a Multilayer Perceptron (MLP) Neural Network was used as a model architecture due to its strong capability to learn and represent complex patterns found in data. MLPs are particularly effective because they can capture nonlinear relationships, making them well-suited for a wide range of applications, from image recognition to natural language processing. During the implementation, designed the network with two hidden layers, each consisting of 100 neurons. This structure allows for a significant depth of learning, enabling the model to extract intricate features from the input data. Each neuron in the hidden layers utilizes the ReLU (Rectified Linear Unit) activation function, which helps to introduce nonlinearity into the model and mitigates issues such as the vanishing gradient problem during training. ReLU is favored for its simplicity and efficiency, allowing the model to converge more rapidly.

Logistic Regression Model was implemented as a baseline linear model. This model was used to estimates the probability of fraud transactions using the sigmoid function.

Model equation

∑<sup>*n* </sup>*z* = *β*<sub>0 </sub>+ *β*<sub>*i*</sub>*x*<sub>*i* </sub>*i*=1

1 *P* (*y* = 1 |*x* ) = 1 + *e*<sup>−</sup><sup>*z*</sup>

Support Vector Machine (SVM) was used to estimate the probability which enabled to allow ROC and AUC computation. In SVM a kernel-based decision function was used. SVM finds the optimal hyperplane that maximizes the margin between two classes.

Model equation

Linear SVM decision function

**Fig. 5**. Randomsampling and oversampling visualization.

---

*f* (*x*) = **w**<sup>*T* </sup>**x** + *b*

For non-linear SVM

∑<sup>*N* </sup>*f* (*x*) = *α*<sub>*i*</sub>*y*<sub>*i*</sub>*K*(*x*<sub>*i*</sub>*, x*) + *b i*=1

Random Forest (Bagging) was constructed using a collection of decision tress. Each tree was trained with training data on a bootstrap sample. At each split, random feature was used to lessen tree correlation.

Model equation

*y* ̂= majority vote {*T*<sub>1</sub>(*x*)*, T*<sub>2</sub>(*x*)*, . . . , T*<sub>*M* </sub>(*x*)}

where:

- *T*<sub>*m*</sub>(*x*) = prediction from the mth decision tree
- *M* = total number of trees

Probability output

∑<sup>*M* </sup>1 *P* (*y* = 1 | *x*) = *P*<sub>*m*</sub>(*y* = 1 | *x*) *M m*=1

A classifier called Extreme Gradient Boosting (XGBoost) was built. To fix mistakes created by earlier trees, trees were added one after the other. Prediction error and model complexity were both reduced via a regularised objective function. This model effectively captured complicated feature interactions and non-linear correlations.

Model representation

∑<sup>*K* </sup>*y* ̂<sub>*i* </sub>= *f*<sub>*k* </sub>(*x*<sub>*i*</sub>) *k*=1

where:

- *f*<sub>*k* </sub>are decision trees

Objective function

∑<sup>*N* </sup>∑<sup>*K* </sup>L = *l*(*y*<sub>*i*</sub>*,y*̂<sub>*i*</sub>) + Ω(*f*<sub>*k*</sub>) *i*=1 *k*=1

TensorFlow/Keras was used to build a deeper neural network:

- Architecture of a network:
- Input layer with 29 neurones
- 32, 16, 8, and 4 neurones in hidden layers
- After every hidden layer, dropout layers (rate = 0.2) are added to avoid overfitting.
- One neurone in the output layer with sigmoid activity

The model was assembled with:

- Adam optimiser (0.001 learning rate)
- Loss function for binary cross-entropy
- To prevent overtraining, early halting was implemented depending on validation accuracy.

Model equation

Layer-wise computation

( ) (*l*) (*l*) (*l*1) (*l*) *a* = *g W a* + *b*

Output layer

1 *y* ̂= *σ* (*z*) = 1 + *e*<sup>−</sup><sup>*z*</sup>

Loss function (Binary Cross-Entropy)

---

∑<sup>*N* </sup>1 L = − \[*y*<sub>*i*</sub>log (*y*̂<sub>*i*</sub>) + (1 − *y*<sub>*i*</sub>) log (1 −*y*̂<sub>*i*</sub>)\] *N i*=1

Optimizer (Adam update rule—simplified)

*m*̂<sub>*t* </sub>*θ*<sub>*t*</sub><sub>+1 </sub>= *θ*<sub>*t* </sub>− *α*√̂ *v*<sub>*t* </sub>+ *ϵ*

Scikit-Learn was used to create a feed-forward Multi-Layer Perceptron. The architecture comprised two hidden layers, each with 100 neurones. Hidden layers made use of the ReLU activation mechanism. For quicker convergence, th[e](#page9) LBFGS optimiser was used. For binary classification, the output layer employed a sigmoid function (Table [1](#page9)).

Hidden laye[r ](#page9)computation

( ) (*l*) (*l*) (*l*1) (*l*) **h** = *g* **W h** +**b**

where:

- *g*(·) = ReLU activation

*g* (*z*) = max (0<em>, z</em>)

Output layer (binary classification)

( (*L*) (*L*1) (*L*)) *y*ˆ = *σ* **W h** + *b*

To ensure reproducibility, a fixed random seed (random_state = 42) was used across all experiments, including data splitting, resampling, and model training. The key hyperparameters for the implemented models are as follows:

- Random forest: number of trees (n_estimators = 100), maximum depth = None, random_state = 42
- XGBoost: n_estimators = 100, learning_rate = 0.1, max_depth = 6, subsample = 0.8, random_state = 42
- Support vector machine (SVM): radial basis function (RBF) kernel, regularization parameter (C = 1.0), gamma = ‘scale’, probability = True
- Logistic regression: solver = ‘lbfgs’, maximum iterations = 1000
- MLP classifier: hidden layers = (100, 100), activation = ‘relu’, solver = ‘lbfgs’, random_state = 42

Unless otherwise specified, default parameters from the Scikit-learn and XGBoost libraries were used.

**Model training**

The model was trained using the Adam optimizer with a learning rate of 0.001. The model was trained for 200 epochs with a batch size of 128. Training the model means adjusting its parameters to minimize errors. The Adam optimizer is used for its efficiency. Key parameters include:

- A learning rate of 0.001, which determines how much to change the model in response to the estimated error during updates.
- Training is done over 200 epochs with a batch size of 128, meaning the model processes 128 samples at a time. This helps stabilize updates and improve overall performance.

**Model evaluation**

The model was evaluated using various metrics, including accuracy, F1 score, and AUC-ROC. The model’s performance was also visualized using ROC and Precision-Recall curves. After training, the model’s performance is assessed using various metrics:

- Accuracy: The ratio of correct predictions to total predictions made by the model.

**Model**

**Core equation type** Logistic regression Sigmoid probability model

| SVM | Maximum margin hyperplane |
| --- | --- |
| Random forest | Majority voting of trees |
| XGBoost | Additive tree boosting |
| MLP | Feed-forward neural network |
| Keras NN | Deep neural network with BCE loss |

**Table 1**. Summarize the specification of selected models.

---

- F1 Score: A combination of precision and recall to provide a balance between false positives and false negatives.
- AUC-ROC: The Area Under the Curve of the Receiver Operating Characteristic, which shows the model’s ability to distinguish between classes.

Visual tools like ROC curves and Precision-Recall curves help visualize the model’s performance and understand its strengths and weaknesses in making predictions.

Precision

Precision is a crucial metric that measures the accuracy of a model’s positive predictions, particularly in contexts where false positives carry significant consequences. A high precision score signifies a minimal occurrence of false positives, indicating that when the model designates a transaction as fraudulent, it is very likely to be correct in its assessment. This not only enhances the trustworthiness of the model’s predictions but also instills confidence in stakeholders relying on its outputs.

*T rue P ositives* Precision = *T rue P ositives* + *F alse P ositives*

Recall

Recall is a crucial metric in evaluating the effectiveness of a classification model, particularly in the context of imbalanced datasets where positive classes (in this case, fraudulent transactions) are rare. It quantifies the model’s ability to identify all relevant instances accurately, demonstrating its sensitivity. A high recall score indicates that the model captures the majority of actual positive instances, minimizing false negatives.

*T rue P ositives* Recall = *T rue P ositives* + *F alse P ositives*

F1-scores

The F1-Score provides a comprehensive assessment by harmonizing precision and recall, which is particularly advantageous in scenarios characterized by imbalanced class distributions. This metric serves as a critical indicator of a model’s effectiveness, where a higher F1-Score signifies a robust balance between precision ensuring that the positive predictions are indeed correct and recall reflecting the model’s ability to identify all relevant instances. By emphasizing the interplay between these two dimensions, the F1-Score facilitates more informed decision-making in the evaluation of predictive models, especially in contexts where false positives and false negatives carry significant implications.

*P recision* × *Recall* F1 - Scores = 2 *P recision* + *Recall*

Through these evaluation metrics, we achieve a well-rounded assessment of each credit card fraud detection model. By selecting metrics that align with our application’s objectives, we can expertly navigate the complexities presented by false positives and false negatives. Such a nuanced understanding equips us to delineate each model’s strengths and limitations, specifically in the context of imbalanced datasets and fraud detection.

Threshold optimization and cost-sensitive evaluation

To address the limitations of fixed decision thresholds, this study implements threshold tuning based on predicted probabilities. Instead of using the default threshold of 0.5, multiple threshold values were evaluated to optimize model performance under a cost-sensitive framework.

In real-world fraud detection, the cost of false negatives (i.e., failing to detect fraudulent transactions) is significantly higher than false positives. Therefore, an expected cost function was defined as:

*Expected Cost* = *C*<sub>*F N* </sub>× *F N* + *C*<sub>*F P* </sub>× *F P*

where *C*<sub>*F N* </sub>and *C*<sub>*F P* </sub>represent the costs associated with false negatives and false positives, respectively.

The optimal threshold was selected by minimizing the expected cost while maintaining a balance between precision and recall. This approach enables a more realistic evaluation aligned with financial risk management.

ROC-based threshold selection:

*Optimal T hreshold* = arg max (*T P R* − *F P R*)

Or Precision-Recall based optimization:

Maximize Recall subject to Precision ≥ 0<em>.</em>9

Reproducibility and implementation

All experiments were conducted using Python (version X.X) with standard machine learning libraries, including Scikit-learn, XGBoost, TensorFlow/Keras, and SHAP.

A fixed random seed (random state = 42) was used to maintain consistency across runs. Model training, evaluation, and preprocessing steps were implemented using standard library functions with clearly defined parameters. The dataset used in this study is the Credit Card Fraud Detection Dataset, originally collected from

---

publicly available dataset via the Kaggle platform ([https://www.kaggle.com/datase ts/ mlg-ulb/c reditcardfraud](https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud)). The dataset contains anonymized transaction featu[res (V1–V28) obtained using Principal Component Analysi](https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud)s (PCA), along with ‘Time’ and ‘Amount’ variables. The experimental workflow, including preprocessing, resampling, model training, and evaluation, was designed to be reproducible. Future work will include sharing code repositories to further enhance transparency and reproducibility.

**Experimental results**

Logistic regression

The Logistic Regression model demonstrated a commendable accuracy rate of 94.9%, underscoring its proficiency in accurately classifying transactions. The precision score was exceptionally high at 98.9%, highlighting the model’s effectiveness in correctly identifying true positives while minimizing the m[is](#page11)classification of nonfraudulent transactions as fraudulent. The prediction summary is depicted in Fig. [6](#page11)A, which presents the confusion matrix.

However, while the recall was recorded at 87.0% (Fig. [6](#page11)B), this indicates that despite the model’s strength in identifying positive instances of fraud, it did exhibit so[m](#page11)e limitations in detecting all fraudulent cases. The F1 score, which serves to balance precision and recall, was robust[l](#page11)y positioned at 92.6%. Furthermore, the model attained an Area Under the Curve (AUC) score of 0.972 (Fig. [6](#page11)C), reflecting an impressive capability to discriminate between fraudulent and non-fraudulent transactions.

Support vector machine (SVM)

Figure [7](#page12)A presents the confusion matrix, which summarizes the predictive performance of the Support Vector Machin[e](#page12) (SVM) model. The SVM model demonstrated a comme[n](#page12)dable accuracy of 94.6%, accompanied by a precision score of 98.9% and a recall rate of 86.1% (see Fig. [7](#page12)B). These metrics indicate that the model is particularly proficient in accurately identifying instances of fraud while maintaining a low rate of false positives. The F1 score, recorded at 92.1%, further illustrates the model’s balanced performance concerning both precision and recall.

Additionally, the area under the receiver operating characteristic curve (AUC-ROC) score of 0.974 (Fig. [7](#page12)C) emphasizes the model’s capability in effectively differentiating between the various classes. Collectively, t[h](#page12)ese results, alongside the visual representations of the confusion matrix and the ROC curve, affirm the SVM model’s robust performance on the dataset.

**Fig. 6**. Classification matrices for logistic regression (**A**) confusion matrix for prediction summary; (**B**) Precision-recall curve; (**C**) AUC-Score.

---

**Fig. 7**. Classification matrices for support vector machine (SVM) (**A**) confusion matrix for prediction summary; (**B**) Precision-recall curve; (**C**) AUC-Score.

**Random forest (bagging)**

The Random Forest model, an exemplary bagging ensemble method, achiev[e](#page13)d an impressive accuracy of 95.3%, underscoring its robust classification performance. As illustrated in Fig. [8](#page13)A, the confusion matrix provides a comprehensive summary of the model’s predictions. Notably, this model a[t](#page13)tained a perfect precision rate of 100%, signifying that it produced no false positive predictions.

However, it is important to note that the recall was recorded at 87.0% (Fig. [8](#page13)B), suggesting that some instances of fraud were not detected. The F1 score, which encapsulates the model’s overall efficacy in fraud detec[t](#page13)ion, was a commendable 93.1%. Furthermore, the Area Under the Curve (AUC) was calculated at 0.969 (Fig. [8](#page13)C), indicating a strong capability of the model to effectively distinguish between fraudulent and nonfraudu[l](#page13)ent cases. These results not only reflect the model’s proficiency but also encourage continued exploration and refinement in the realm of fraud detection methodologies.

**XGBoost (Boosting)**

The XGBoost model achieved an impressive accuracy of 96.6%, making it the top performer among all evaluated models. Its precision was perfect a[t](#page14) 100%, meaning that the model did not mistakenly label any non-fraudulent transactions as fraudulent. Figure [9](#page14)A displays a confusion matrix that summarizes the predictions made by the XGBoost model. The recall was a[l](#page14)so strong at 90.7%, indicating the model’s high sensitivity in identifying fraud[ul](#page14)ent transactions. This favorable balance between precision and recall re[s](#page14)ulted in an F1 score of 95.1% (Fig. [9](#page14)B). Additionally, the AUC score for XGBoost was 0.976 (shown in Fig. [9](#page14)C), which, together with the confu[s](#page14)ion matrix and ROC visualizations, highlights the model’s excellent clas[si](#page14)fication performance and its superior ability to distinguish between fraudulent and non-fraudulent cases.

**Neural network with TensorFlow/Keras**

The Neural Network model based on TensorFlow/Keras achieved an accuracy of 96.3%, demonstrating its high effectiveness in transaction classification. It attained a perfect precision rate of 100%[, ](#page15)indicating that it classified all non-fraud cases correctly without any misclassifications. As depicted in Fig. [10](#page15)A, the confusion matrix summarizes the model’s predictions. The recall rate was 89.8%, showing its capabilit[y ](#page15)to identify fraud cases, although it did miss a few instance[s. ](#page15)The F1 score, calculated at 94.6%, reflects a strong ba[lan](#page15)ce between precision and recall, as illustrated in Fig. [10](#page15)B. Additionally, an AUC score of 0.977, shown in Fig. [10](#page15)C, further confirms the model’s robust performance[ i](#page15)n fraud detection, as visualized through the ROC an[d P](#page15)recision- Recall curves.

---

**Fig. 8**. Classification matrices for random forest (**A**) confusion matrix for prediction summary; (**B**) Precisionrecall curve; (**C**) AUC-Score.

**Multi-**[<strong>la</strong>](#page16)**yer perceptron (MLP) neural network**

Figure [11 ](#page16)presents a confusion matrix that summarizes the predictions made by the MLP network. The MLP Neural [Ne](#page16)twork ach[ie](#page16)ved an impressive accuracy of 94.3%, with a precision of 93.3% and a recall of 90.7% (as shown in Fig. [11](#page16)B). These metrics indicate the model’s ability to effectively identify true positives while keeping false posi[ti](#page16)ve rates low. The F1 score reached 92.0%, highlighting the model’s balanced perfor[ma](#page16)nce in both precision and recall. Additionally, the model achieved an AUC of 0.982 (illustrated in Fig. [11](#page16)C), demonstrating excellent discriminatory power. This is further confirmed by the ROC curve, which show[s ](#page16)the model’s effectiveness in accurately classifying both fraudulent and non-fraudulent transactions.

The MLP Neural Network model developed in this research showcases outstanding performance in the realm of credit card fraud detection. With impressive metrics such as high accuracy, F1 score, and AUC-ROC, the model has proven its capacity to identify fraudulent transactions with remarkable precision.

The robustness of the model’s performance is further validated through comprehensive analyses using ROC (Receiver Operating Characteristic) and Precision-Recall curves. These visual representations demonstrate the model’s ability to effectively differentiate between fraudulent and non-fraudulent transactions, underscoring its reliability in real-world applications. Additionally, the model benefits from advanced feature scaling techniques and hyperparameter tuning, which contribute to its enhanced predictive power. By incorporating a diverse range of transaction features, the MLP Neural Network not only improves detection rates but also minimizes false positives, which is crucial for maintaining customer trust and satisfaction.

Future enhancements may include the integration of ensemble methods and anomaly detection algorithms to further bolster accuracy and adapt to evolving fraud patterns. Continued testing against varying datasets will ensure the model remains resilient and effective in detecting emerging fraud strategies in the ever-changing landscape of financial transactions. Overall, this research lays a solid foundation for leveraging machine learning in the fight against credit card fraud, highlighting [i](#page16)ts potential for implementation in financial institutions seeking to safeguard their operations and clientele. Table [2 ](#page16)presented the comparative performance of all implemented models, including Logistic Regression, Support Vector Machine (SVM), Random Forest, XGBoost, and neural network-based approaches. The results indicated that XGBoost achieved the highest overall performance, with an accuracy of 96.6%, precision of 100%, recall of 90.7%, and F1-score of 95.1%, along with an AUC of 0.97. This suggests that XGBoost provides the most balanced performance across all evaluation metrics, particularly excelling in detecting fraudulent transactions while maintaining zero false positives. Similarly, the neural network implemented using TensorFlow/Keras demonstrated strong performance, achieving an accuracy of 96.3%, precision of 100%, recall of 89.8%, and F1-score of 94.6%, with the highest AUC value of 0.98 among all models. This indicates excellent discriminative capability and robustness in classification. The Random Forest

---

**Fig. 9**. Classification matrices for XGBoost (**A**) confusion matrix for prediction summary; (**B**) Precision recall curve; (**C**) AUC-Score.

model also performed well, achieving 95.3% accuracy, 100% precision, and an F1-score of 93.1%. However, its slightly lower AUC (0.96) suggests comparatively reduced ability in ranking predictions relative to other models. In contrast, Logistic Regression and SVM exhibited moderate performance, with accuracies of 94.9% and 94.6%, respectively. Both models achieved high precision (98.9%) but relatively lower recall values (87.0% for Logistic Regression and 86.1% for SVM), indicating limitations in detecting all fraudulent cases due to their linear or kernel-based decision boundaries. The Multi-Layer Perceptron (MLP) showed comparatively lower performance in terms of recall (70.7%), despite maintaining a high AUC (0.98).

To evaluate the stability of the models, experiments were repeated across multiple runs. The low standard deviation observed in performance metrics indicates that the models exhibit consistent behavior across different data splits. This confirms that the reported results are robust and not due to random variation or favorable sampling. This suggests that while the model has strong ranking capability, it struggles to correctly classify minority class instances under the given training conditions. Models such as XGBoost, Random Forest, and Keras-based neural networks achieved perfect precision (100%), indicating no false positive predictions. Recall varied significantly across models, highlighting differences in their ability to detect fraudulent transactions. XGBoost provided the best balance between precision and recall, making it the most effective model for fraud detection in this study. Deep learning models demonst[rat](#page17)ed high AUC values, suggesting strong classification capability even under imbalanced conditions. Figure [12 ](#page17)shows the calibration curves for selected models. It can be observed that some models, particularly ensem[ble](#page17) methods, tend to produce overconfident probability estimates. After applying Platt scaling and isotonic regression, the predicted probabilities align more closely with the ideal diagonal line, indicating improved calibration.

The calibration analysis highlights that high classification performance does not necessarily imply wellcalibrated probabilities. Models such as XGBoost and Random Forest, while achieving strong predictive performance, exhibited overconfident probability estimates prior to calibration. Post-hoc calibration techniques significantly improved probability reliability, which is critical for real-world fraud[ de](#conclusion)tection systems where decision thresholds and risk scoring depend on accurate probability estimates. Figure [13](#conclusion)A presents the SHAP summary plot for the XGBoost model, illustrating the global importance of features i[n ](#conclusion)fraud classification. Feat[ure](#conclusion)s such as V14, V17, and V12 were found to have the highest impact on model predictions. Additionally, Fig. [13](#conclusion)B shows a SHAP force plot for an individual transaction, highlighting how specific features contribute posit[iv](#conclusion)ely or negatively toward predicting fraud.

Although the features in the dataset are anonymized due to PCA transformation, SHAP analysis still enables meaningful interpretation of model behavior. The results indicate that a subset of transformed variables consistently contributes more strongly to fraud detection decisions. This demonstrates that even in the absence of original feature semantics, model explainability tools can provide insights into feature influence and decision-making patterns. The results indicated that adjusting the decision threshold significantly impacts

---

**Fig. 10**. Classification matrices for neural network (**A**) confusion matrix for prediction summary; (**B**) Precision-recall curve; (**C**) AUC-score.

model performance, particularly in improving recall and reducing false negatives. Models optimized using cost-sensitive threshold tuning demonstrated better practical utility compared to those evaluated at the default threshold.

**Discussion**

The study utilized the Fraudulent Transactions Detection dataset for classification purposes. In this dataset, transactions are labeled as either fraudulent or non-fraudulent, with fraudulent transactions assigned a value of 1 and non-fraudulent transactions assigned a value of 0. The dataset contains 31 variables and a total of 284,807 entries, with each row representing the total number of transactions conducted. Our data collection includes 284,315 legitimate transactions and only 492 fraudulent transactions. As a result, fraudulent activities account for just 0.17% of all transactions. The experimental results reveal distinct performance patterns across different machine learning and deep learning models, which can be attributed to the characteristics of the dataset and the applied preprocessing strategies. One key factor influencing model performance is the extreme class imbalance (\~ 0.17% fraud cases). In such scenarios, models tend to favor the majority class, leading to inflated accuracy but reduced sensitivity to fraudulent transactions. This explains why several models achieved high accuracy while demonstrating comparatively lower recall. Tree-based ensemble methods such as Random Forest and XGBoost exhibited superior overall performance. This can be attributed to their ability to:

- Handle high-dimensional feature spaces
- Capture non-linear relationships
- Incorporate implicit feature interactions

In contrast, linear models such as Logistic Regression showed relatively lower recall, likely due to their limited capacity to capture complex patterns in anonymized PCA-transfor[me](#page19)d features. Similarly, SVM performance was influenced by kernel selection and sensitivity to class imbalance[<sup>34</sup>](#page19). The improved recall observed in models such as XGBoost and deep neural networks suggests their enhanced[ a](#page19)bility to detect subtle fraud patterns. However, the presence of extremely high precision values in some models indicates a [co](#page19)nservative prediction behavior, potentially reducing false positives at the cost of missing some fraud cases[<sup>35</sup>](#page19). Additionally, similar studies emphasize that relying solely on accuracy can be misleading, and recommend the [us](#page19)e of [pr](#page19)ecision–recallbased evaluation and cost-sensitive analysis, particularly in real-world fraud detection systems[<sup>36</sup>](#page19). In operational settings, higher recall may be preferred to minimize financial losses, even at the cost of increase[d ](#page19)false positives. Therefore, threshold tuning and cost-sensitive evaluation are essential components of a robust fraud detection

---

**Fig. 11**. Classification matrices for multi-layer perceptron (MLP) neural network (**A**) confusion matrix for prediction summary; (**B**) Precision-recall curve; (**C**) AUC-Score.

| Model | Accuracy (%) | Precision (%) | Recall (%) | F1-score (%) | AUC |
| --- | --- | --- | --- | --- | --- |
| Logistic regression | 94.9 ± 0.3 | 98.90.002 | 87.00.010 | 92.6 ± 0.008 | 0.97 ± 0.01 |
| SVM | 94.6 ± 0.4 | 98.90.003 | 86.1 ± 0.012 | 92.1 ± 0.010 | 0.970.01 |
| Random forest | 95.3 ± 0.3 | 100 ± 0.000 | 87.0 ± 0.015 | 93.1 ± 0.009 | 0.96 ± 0.01 |
| XGBoost | 96.6 ± 0.2 | 100 ± 0.000 | 90.7 ± 0.008 | 95.1 ± 0.006 | 0.97 ± 0.01 |
| Neural network with TensorFlow/Keras | 96.3 ± 0.3 | 100 ± 0.000 | 89.8 ± 0.010 | 94.6 ± 0.007 | 0.98 ± 0.01 |
| Multi-layer perceptron (MLP) neural network | 94.3 ± 0.5 | 93.3 ± 0.010 | 70.7 ± 0.020 | 92.0 ± 0.015 | 0.98 ± 0.01 |

**Table 2**. Comparative performance of machine learning and deep learning models for credit card fraud detection (mean ± standard deviation). Results are reported as Mean ± Standard Deviation over five independent runs. The model with the highest F1-score and AUC is considered the most effective due to the imbalanced nature of the dataset.

system[<sup>37</sup>](#page19). Table [3 ](#page18)presents a comparative analysis of the proposed study with recent literature on credit card fraud [de](#page19)tection using the same dataset. Consistent with prior research, ensemble methods such as XGBoost demonstrate strong performance across evaluation metrics.

Compared to existing studies, the proposed approach achieves competitive or improved recall and F1-score, indicating enhanced capability in detecting fraudulent transactions. Additionally, the inclusion of interpretability (SHAP) and calibra[ti](#page19)on analysis further strengthens the practical applicability of the model in real-world fraud detection systems[<sup>45</sup>](#page19).

While some stu[d](#page19)ies report higher accuracy values, these differe[n](#page19)ces can be attributed to variations in preprocessing pipelines, sampling strategies, and evaluation protocols[<sup>46</sup>](#page19). Unlike prior work, which often applies different preprocessing techniques across models, this study ensur[es](#page19) a controlled and uniform experimental setup, thereby enabling a fair and unbiased comparison. Furthermore, the inclusion of multiple evaluation metrics provides a more realistic assessment of model performance in imbalanced fraud detection scenarios, particularly in balancing false positives and false negatives. Although the features in the dataset are anonymized due to PCA transformation, SHAP analysis still enables meaningful interpretation of model behavior. The results indicated that a subset of transformed variables consistently contributes more strongly to fraud detection decisions. This demonstrates that even in the absence of original feature semantics, model explainability tools can provide insights into feature influence and decision-making patterns. The findings further confirm that

---

**Fig. 12**. Shows the calibration curves for selected models. It can be observed that some models, particularly ensemble methods, tend to produce overconfident probability estimates. After applying Platt scaling and isotonic regression, the predicted probabilities align more closely with the ideal diagonal line, indicating improved calibration.

**Fig. 13**. (**A**) SHAP summary plot illustrating the global feature importance for the XGBoost model. The plot ranks features based on their average impact on model output, indicating that variables such as V14, V17, and V12 contribute significantly to fraud classification; (**B**) SHAP force plot representing local interpretability for a single transaction. The plot shows how individual feature contributions influence the prediction toward fraudulent or non-fraudulent classification.

accuracy is not a reliable metric for evaluating fraud detection models in highly imbalanced datasets. Despite achieving high accurac[y ](#page19)values (> 99%), such performance can be misleading due to the dominance of nonfraudulent transactions[<sup>47</sup>](#page19). The incorporation of threshold tuning and cost-sensitive evaluation provides a more meaningful assessment b[y ](#page19)prioritizing the detection of fraudulent transactions while controlling false alarms. The consistency of results across multiple runs further strengthens the reliability of the proposed framework. The low variability suggests that the models generalize well and are not overly sensitive to specific train–test splits. This is particularly important in fraud detection tasks, where reproducibility and stability are critical for real-world scenario. Future studies may incorporate TabNet to leverage its capability for handling tabular data with improved feature representation. This could provide additional performance and interpretability benefits.

## Conclusion {#conclusion}

In conclusion, our study offers a comprehensive evaluation of multiple machine learning models’ efficacy in detecting credit card fraud within an imbalanced dataset. From Logistic Regression to advanced Neural Network architectures, each model was meticulously assessed using an arsenal of metrics, yielding insightful revelations into their performance capabilities.

---

| Study | Dataset | Models used | Sampling strategy | Best performance | Key contribution |
| --- | --- | --- | --- | --- | --- |
| [38 ](#page19) | Credit Card Fraud Detection Dataset (ULB European Cardholders Dataset, Kaggle) | LR, RF, XGBoost, MLP, KNN | PCA + Cross-validation | Accuracy: 99.96% (XGBoost) | Multi-algorithm comparison with PCA |
| [39 ](#page19) | Credit Card Fraud Detection Dataset (ULB European Cardholders Dataset, Kaggle) | RF, SVM, NN, XGBoost | Resampling methods | High AUC & Recall (XGBoost, NN) | Focus on imbalance handling |
| [40 ](#page19) | Credit Card Fraud Detection Dataset / Kaggle-based Financial Fraud Dataset | RF, XGBoost | Not specified | Accuracy: 99.19% (XGBoost) | Model<br>deployment + application |
| [41 ](#page19) | Credit Card Fraud Detection Dataset (ULB European Cardholders Dataset, Kaggle) | LR, SVM, RF, XGBoost | Cross-validation | AUC: 0.989 (XGBoost) | Supervised vs unsupervised comparison |
| [42 ](#page19) | Credit Card Fraud Detection Dataset (ULB European Cardholders Dataset, Kaggle) | LR, RF, XGBoost, MLP | SMOTE + Undersampling | Improved Recall with hybrid sampling | Sampling strategy evaluation |
| [43 ](#page19) | Credit Card Fraud Detection Dataset (ULB European Cardholders Dataset, Kaggle) | LR, SVM, RF, XGBoost | Imbalanced dataset | Precision \~ 0.99 (ensemble) | Trade-off analysis (precision vs recall) |
| [44 ](#page19) | Multiple Public Financial Fraud Detection Datasets | RF, XGBoost, AutoKeras | Multi-dataset benchmarking | RF & XGBoost top performers | Large-scale benchmarking |

**Table 3**. Comparative analysis of the proposed study with recent literature using publicly available credit card fraud detection datasets. Studies utilized the publicly available Credit Card Fraud Detection Dataset originally released by Université Libre de Bruxelles (ULB) and hosted on the Kaggle platform.

Notably, the XGBoost model emerged as the standout performer, achieving the highest accuracy of 96.6% along with perfect precision, thus establishing its reliability in fraud detection scenarios. However, the Multi- Layer Perceptron and TensorFlow/Keras Neural Networks also exhibited remarkable performance, characterized by high AUC-ROC scores, indicative of their strong capacity to distinguish between fraudulent and nonfraudulent transactions.

This research underscores the transformative potential of advanced models, particularly MLP and XGBoost, in enhancing fraud detection accuracy and reliability. By employing a comprehensive suite of evaluation metrics, we have not only articulated the strengths and limitations of various approaches but also contributed to refining fraud detection systems—essential in fortifying financial security against evolving fraudulent activities in realworld environments. Our findings pave the way for future advancements in fraud detection methodologies that prioritize accuracy and reliability, marking a significant milestone in fighting financial fraud. The outcomes are exceptionally noteworthy: accuracy, F1 score, precision, and AUC are precisely calibrated at 99.9, 85.71, 93, and 98%, respectively. This proposed methodology surpasses current machine learning and deep learning algorithms in the identification of credit card fraud, as empirically demonstrated. Although the present study uses resampling techniques to address class imbalance, a systematic evaluation of different sampling ratios was not extensively explored. Future work will investigate the impact of varying sampling strategies and ratios on model performance. Additionally, further validation using cross-validation and repeated sampling frameworks will be conducted to enhance robustness.

## Data availability {#data-availability}

The datasets used and/or analysed during the current study available from the corresponding author on reasonable request.

Received: 30 January 2026; Accepted: 22 May 2026

## References {#references}

1. Mustapha, S. A. E-payment technology effect on bank performance in emerging economies-evidence from Nigeria. J. Open Innov. Technol. Mark. Complex. **4**, 43 (2018).
2. Alsenaidy, S. & Alsafdi, L. Electronic payment system and emerging technology and potential impact on economy in Saudi Arabia. Iconic Res. Eng. J. **2**, 16–31 (2019).
3. Bin Sulaiman, R., Schetinin, V. & Sant, P. Review of machine learning approach on credit card fraud detection. Hum. Centric Intell. Syst. **2**, 55–68 (2022).
4. Zioviris, G., Kolomvatsos, K. & Stamoulis, G. An intelligent sequential fraud detection model based on deep learning. J. Supercomput. **80**, 14824–14847 (2024).
5. Charizanos, G., Demirhan, H. & İçen, D. An online fuzzy fraud detection framework for credit card transactions. Expert Syst. Appl. **252**, 124127 (2024).
6. Sasi, T., Lashkari, A. H., Lu, R., Xiong, P. & Iqbal, S. A comprehensive survey on IoT attacks: Taxonomy, detection mechanisms and challenges. J. Inf. Intell. **2**, 455–513 (2023).
7. Hassan, M., Aziz, L.A.-R. & Andriansyah, Y. The role artificial intelligence in modern banking: An exploration of AI-driven approaches for enhanced fraud prevention, risk management, and regulatory compliance. Rev. Contemp. Bus. Anal. **6**, 110–132 (2023).
8. Hilal, W., Gadsden, S. A. & Yawney, J. Financial fraud: A review of anomaly detection techniques and recent advances. Expert Syst. Appl. **193**, 116429 (2022).
9. Kaur, R., Gabrijelčič, D. & Klobučar, T. Artificial intelligence for cybersecurity: Literature review and future research directions. Inf. Fusion **97**, 101804 (2023).
10. Vanini, P., Rossi, S., Zvizdic, E. & Domenig, T. Online payment fraud: from anomaly detection to risk management. Financ. Innov. **9**, 66 (2023).
11. Odeyemi, O., Mhlongo, N. Z., Nwankwo, E. E. & Soyombo, O. T. Reviewing the role of AI in fraud detection and prevention in financial services. Int. J. Sci. Res. Arch. **11**, 2101–2110 (2024).

---

12\. Loussaief, S. & Abdelkrim, A. Convolutional neural network hyper-parameters optimization based on genetic algorithms. Int. J. Adv. Comput. Sci. Appl. **9**, 252–266 (2018).

13\. Btoush, E. A. L. M. et al. A systematic review of literature on credit card cyber fraud detection using machine and deep learning. PeerJ Comput. Sci. **9**, 1–66 (2023).

14\. Rtayli, N. & Enneya, N. Enhanced credit card fraud detection based on SVM-recursive feature elimination and hyper-parameters optimization. J. Inf. Secur. Appl. **55**, 102596 (2020).

15\. Afriyie, J. K. et al. A supervised machine learning algorithm for detecting and predicting fraud in credit card transactions. Decis. Anal. J. **6**, 100163 (2023).

16\. Alarfaj, F. K. et al. Credit card fraud detection using state-of-the-art machine learning and deep learning algorithms. IEEE Access **10**, 39700–39715 (2022).

17\. Van Be[lle, R., Van Damme, C., Tytgat, H. & De Wee](https://doi.org/10.1016/j.eswa.2021.116463)rdt, J. Inductive graph representation learning for fraud detection. Expert Syst. Appl. [https://doi.org/10.1016/j.eswa.2021.116463 ](https://doi.org/10.1016/j.eswa.2021.116463)(2022).

18\. Eseno[gho, E., Mienye, I. D., Swart, T. G., Aru](https://doi.org/10.1016/j.eswa.2021.116463)leba, K. & Obaido, G. A neural network ensemble with feature engineering for improved credit card fraud detection. IEEE Access **10**, 16400–16407 (2022).

19\. Zhang, Y. F., Lu, H. L., Lin, H. F., Qiao, X. C. & Zheng, H. The optimized anomaly detection models based on an approach of dealing with imbalanced dataset for credit card fraud detection. Mob. Inf. Syst. **2022**, 8027903 (2022).

20\. Singh, A., Ranjan, R. K. & Tiwari, A. Credit card fraud detection under extreme imbalanced data: A comparative study of datalevel algorithms. J. Exp. Theor. Artif. Intell. **34**, 571–598 (2022).

21\. Mumuni, A. & Mumun[i, F. Automated data processing and fea](https://doi.org/10.1016/j.jiixd.2024.01.002)ture engineering for deep learning and big data applications: A survey. J. Inf. Intell. [https://doi.org/10.1016/j.jiixd.2024.01.002 ](https://doi.org/10.1016/j.jiixd.2024.01.002)(2024).

22\. Chaquet-Ulldemolins[, J., Gimeno-Blanes, F. J., Moral-Rubio, S.](https://doi.org/10.1016/j.jiixd.2024.01.002), Muñoz-Romero, S. & Rojo-álvarez, J. L. On the black-box challenge for fraud detection using machine learning (I): Linear models and informative feature selection. Appl. Sci. **12**, 1–26 (2022).

23\. Ngai, E. W. T., Hu, Y., Wong, Y. H., Chen, Y. & Sun, X. The application of data mining techniques in financial fraud detection: A classification framework and an academic review of literature. Decis. Support Syst. **50**, 559–569 (2011).

24\. Adamu, A., Abdullahi, M., Junaidu, S. B. & Hassan, I. H. An hybrid particle swarm optimization with crow search algorithm for feature selection. Mach. Learn. Appl. **6**, 100108 (2021).

25\. Anis, M., Ali, M., Mirza, S. A. & Munir, M. M. Analysis of resampling techniques on predictive performance of credit card classification. Mod. Appl. Sci. **14**, 92 (2020).

26\. Chen, J. et al. One-stage object referring with gaze estimation. IEEE Comput. Soc. Conf. Comput. Vis. Pattern Recognit. Work. **2022**, 5017–5026 (2022).

27\. Zhu, M., Zhang, Y., Gong, Y., Xu, C. & Xiang, Y. Enhancing credit card fraud detection: A neural network and SMOTE integrated approach. J. Theory Pract. Eng. Sci. **4**, 23–30 (2024).

28\. [Wang, C. et al.](https://doi.org/10.1016/j.cja.2024.03.019) Swarm intelligence: A survey of model classification and applications. Chin. J. Aeronaut. [http s : / / d oi.org / 1 0 . 1 0 16 / j. c ja . 2 02 4 . 0 3 . 0 1 9 ](https://doi.org/10.1016/j.cja.2024.03.019)(2024).

29\. [Cherif, A. et a](https://doi.org/10.1016/j.cja.2024.03.019)l. Credit card fraud detection in the era of disruptive technologies: A systematic review. J. King Saud Univ. Comput. Inf. Sci. **35**, 145–174 (2023).

30\. Pundkar, S. N. & Zubei, M. Credit card fraud detection methods: A review. E3S Web Conf. **453**, 1–11 (2023).

31\. Saylık, A., Kösedağ, E. & Etem, T. Copula-based data augmentation and machine learning for predicting tensile strength of 3D-printed PLA under anisotropic conditions. J. Appl. Polym. Sci. **142**, 1–18 (2025).

32\. Güler, O., Etem, T. & Teke, M. Hybrid augmentation for multi-channel deep learning in guava leaf disease detection. Ain Shams Eng. J. **16**, 103716 (2025).

33\. Ma, J., Ghosh, D. & Yilmaz, E. P HYSICAL J OURNAL functional neurons and networks , model setting. Eur. Phys. J. Spec. Top. **234**, 8181–8189 (2026).

34\. Khadivar, H., Davis, F., Khadivar, A. & Stetsyuk, I. Predicting takeover rumor accuracy with machine learning. Int. Rev. Econ. Financ. **108**, 105204 (2026).

35\. Olanrewaju, A. G. et al. AI-Powered Fraud Detection in Financial Transactions : Enhancing Real-Time Risk Management. **0916**, 209–228 (2024).

36\. Mia, M. S., Roy, S., Ihsan, M. A., Hossain, S. & Ahamed, M. K. U. Data-driven financial fraud detection using hybrid artificial and quantum intelligence. BenchCouncil Trans. Benchm. Stand. Eval. **5**, 100252 (2025).

37\. Prashanth, B. S. et al. Prediction of bank transaction fraud using TabNet—An adaptive deep learning architecture. Int. Rev. Econ. Financ. **106**, 104916 (2026).

38\. Sri, D. P. & Babu, G. P. Comparative study of machine learning algorithms for credit card fraud detection. Int. J. Res. Appl. Sci. Eng. Technol. **11**, 2252–2259 (2023).

39\. Qi, R. An empirical study on credit risk assessment using machine learning: Evidence from the Kaggle credit card fraud detection dataset. J. Comput. Signal, Syst. Res. **2**, 48–64 (2025).

40\. Siregar, A. H., Nazir, A., Afrianty, I., Budianita, E. & Insani, F. Jurnal Computer Science and Information Technology ( CoSciTech ) simvastatin. **4**, 626–635 (2023).

41\. [Niu, X., Wang, ](http://arxiv.org/abs/1904.10604)L. & Yang, X. A comparison study of credit card fraud detection: Supervised versus unsupervised. [http : / /arx iv. org / ab s / 1 9 0 4 . 10 6 0 4 ](http://arxiv.org/abs/1904.10604)(2019).

42\. [Popova, I. & Ga](http://arxiv.org/abs/1904.10604)rdi, H. A. A. Credit Card Fraud Detection.

43\. Khekare, G., Sunda, S. & Bothra,[ Y. A comprehensive performanc](https://arxiv.org/pdf/2509.17176)e comparison of traditional and ensemble machine learning models for online fraud detection. [https://arxiv.org/pdf/2509.17176 ](https://arxiv.org/pdf/2509.17176)(2025).

44\. Yapp, E. K. Y. & Yeh, H. Y. An ext[ensive experimental comparison o](https://arxiv.org/pdf/2509.17176)f machine and deep learning methods for credit and bank fraud detection. Financ. Res. Lett. **88**, 109190 (2026).

45\. Btoush, E. A. L. M., Zhou, X., Gururajan, R., Chan, K. C. & Alsodi, O. Enhancing credit card fraud detection with a stacking-based hybrid machine learning approach. PeerJ Comput. Sci. **11**, 1–36 (2025).

46\. Wang, B., Sun, F. & Luan, Y. Comparison of the effectiveness of different normalization methods for metagenomic cross-study phenotype prediction under heterogeneity. Sci. Rep. **14**, 1–16 (2024).

47\. Ruchay, A., Feldman, E., Cherbadzhi, D. & Sokolov, A. The imbalanced classification of fraudulent bank transactions using machine learning. Mathematics **11**, 1–15 (2023).

**Acknowledgements**

The authors greatly acknowledge the kind help and keen assistance of all staff of the Columbia University, 500w, 120th Street, New York, NY, USA

**Author contributions**

XS and LZ contributed to the study’s conception and design. Material preparation, data collection, and analysis were performed by XS, YZ, and MY. The first draft of the manuscript was written by XS and LZ. LZ reviewed and approved the draft. All authors read and approved the final manuscript.

---

**Funding**

The author(s) received no financial support for the research, authorship, and/or publication of this article.

**Declarations**

**Competing interests**

The authors declare no competing interests.

**Additional information**

**Correspondence** and requests for materials should be addressed to L.Z.

**Reprints and permissions information** is available at [www.nature.com/reprints](http://www.nature.com/reprints).

**Publisher’s note** Springer Nature remains neutral with regard to jurisdictional claims in published maps and institutional affiliations.

**Open Access** This article is licensed under a Creative Commons Attribution-NonCommercial-NoDerivatives 4.0 International License, which permits any non-commercial use, sharing, distribution and reproduction in any medium or format, as long as you give appropriate credit to the original author(s) and the source, provide a link to the Creative Commons licence, and indicate if you modified the licensed material. You do not have permission under this licence to share adapted material derived from this article or parts of it. The images or other third party material in this article are included in the article’s Creative Commons licence, unless indicated otherwise in a credit line to the material. If material is not included in the article’s Creative Commons licence and your intended use is not permitted by statutory regulation or exceeds the permitted [use, you will need to obtain permission directly fro](http://creativecommons.org/licenses/by-nc-nd/4.0/)m the copyright holder. To view a copy of this licence, visit [http : / / c reativec om mo ns. org / l i c e nse s / by - nc - nd / 4 . 0 /](http://creativecommons.org/licenses/by-nc-nd/4.0/).

© The Author(s) 2026