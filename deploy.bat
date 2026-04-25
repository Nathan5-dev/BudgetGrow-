git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/Nathan5-dev/BudgetGrow-
git push -u origin main
echo "Git Push Completed."

gcloud run deploy budgetgrow --source . --region us-central1 --allow-unauthenticated
echo "Cloud Run Deployment Completed."
