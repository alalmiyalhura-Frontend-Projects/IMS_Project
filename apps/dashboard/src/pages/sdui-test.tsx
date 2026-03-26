/**
 * SDUI Test Page
 *
 * Tests the SDUI system with actual backend responses
 */

import { useState } from "react";
import { ListScene, SDUIRenderer, safeTransformSchema } from "@repo/sdui";
import { Card, CardContent, CardHeader, CardTitle } from "@vivtel/ui/base";
import { Button } from "@vivtel/ui/base";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@vivtel/ui/base";
import { Alert, AlertDescription } from "@vivtel/ui/base";
import { AlertCircle, CheckCircle } from "lucide-react";

// Import the test JSON files
import listResponse from "./test-data-res/list-res.json";
import showResponse from "./test-data-res/show-res.json";
import createResponse from "./test-data-res/create-res.json";
import editResponse from "./test-data-res/edit-res.json";

export default function SDUITestPage() {
  const [activeScene, setActiveScene] = useState<
    "list" | "show" | "create" | "edit"
  >("list");
  const [validationResults, setValidationResults] = useState<
    Record<string, any>
  >({});

  // Test schema transformation
  const testSchemaTransformation = (_sceneName: string, response: any) => {
    try {
      const backendSchema = response;
      const frontendSchema = safeTransformSchema(backendSchema);
      if (!frontendSchema) {
        return {
          success: false,
          error: "Schema transformation returned null",
          backendSchema,
        };
      }

      return {
        success: true,
        backendSchema,
        frontendSchema,
        transformedFields:
          frontendSchema.layout?.tabs?.[0]?.sections?.[0]?.fields?.length || 0,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
        stack: error.stack,
      };
    }
  };

  // Run all validations
  const runValidations = () => {
    const results = {
      list: testSchemaTransformation("list", listResponse),
      show: testSchemaTransformation("show", showResponse),
      create: testSchemaTransformation("create", createResponse),
      edit: testSchemaTransformation("edit", editResponse),
    };

    setValidationResults(results);
  };

  // Get current response based on active scene
  const getCurrentResponse = () => {
    switch (activeScene) {
      case "list":
        return listResponse;
      case "show":
        return showResponse;
      case "create":
        return createResponse;
      case "edit":
        return editResponse;
    }
  };

  const currentResponse = getCurrentResponse();
  const transformedSchema = safeTransformSchema(currentResponse);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">SDUI System Test</h1>
          <p className="text-muted-foreground">
            Testing schema transformation and rendering with actual backend
            responses
          </p>
        </div>
        <Button onClick={runValidations}>Run Validations</Button>
      </div>

      {/* Validation Results */}
      {Object.keys(validationResults).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Validation Results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(validationResults).map(
              ([scene, result]: [string, any]) => (
                <div
                  key={scene}
                  className="flex items-start gap-3 p-3 border rounded-lg"
                >
                  {result.success ? (
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-red-500 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <div className="font-semibold capitalize">
                      {scene} Scene
                    </div>
                    {result.success ? (
                      <div className="text-sm text-muted-foreground">
                        ✓ Transformed successfully ({result.transformedFields}{" "}
                        fields)
                      </div>
                    ) : (
                      <div className="text-sm text-red-600">
                        ✗ {result.error}
                      </div>
                    )}
                  </div>
                </div>
              ),
            )}
          </CardContent>
        </Card>
      )}

      {/* Scene Selector */}
      <Tabs value={activeScene} onValueChange={(v) => setActiveScene(v as any)}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="list">List Scene</TabsTrigger>
          <TabsTrigger value="show">Show Scene</TabsTrigger>
          <TabsTrigger value="create">Create Scene</TabsTrigger>
          <TabsTrigger value="edit">Edit Scene</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-4">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              List scene rendering is not yet implemented in this test. The
              schema transformation can be validated above.
            </AlertDescription>
          </Alert>

          {transformedSchema && (
            <Card>
              <CardHeader>
                <CardTitle>Transformed Schema Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-xs overflow-auto max-h-96 bg-muted p-4 rounded">
                  {JSON.stringify(transformedSchema, null, 2)}
                </pre>
                {/* <ListScene schema={transformedSchema} /> */}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="show" className="space-y-4">
          {transformedSchema ? (
            <Card>
              <CardHeader>
                <CardTitle>Show Scene Rendering</CardTitle>
              </CardHeader>
              <CardContent>
                <Alert className="mb-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    This will render the ShowScene component with the
                    transformed schema. Note: Actual data fetching is mocked for
                    this test.
                  </AlertDescription>
                </Alert>

                <div className="border rounded-lg p-4">
                  <pre className="text-xs overflow-auto max-h-96 bg-muted p-4 rounded">
                    {JSON.stringify(transformedSchema, null, 2)}
                  </pre>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Failed to transform schema. Check the validation results above.
              </AlertDescription>
            </Alert>
          )}
        </TabsContent>

        <TabsContent value="create" className="space-y-4">
          {transformedSchema ? (
            <Card>
              <CardHeader>
                <CardTitle>Create Form Rendering</CardTitle>
              </CardHeader>
              <CardContent>
                <Alert className="mb-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    This will render the FormScene component with the
                    transformed schema.
                  </AlertDescription>
                </Alert>

                <div className="border rounded-lg p-4">
                  <pre className="text-xs overflow-auto max-h-96 bg-muted p-4 rounded">
                    {JSON.stringify(transformedSchema, null, 2)}
                  </pre>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Failed to transform schema. Check the validation results above.
              </AlertDescription>
            </Alert>
          )}
        </TabsContent>

        <TabsContent value="edit" className="space-y-4">
          {transformedSchema ? (
            <Card>
              <CardHeader>
                <CardTitle>Edit Form Rendering</CardTitle>
              </CardHeader>
              <CardContent>
                <Alert className="mb-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    This will render the FormScene component with the
                    transformed schema.
                  </AlertDescription>
                </Alert>

                <div className="border rounded-lg p-4">
                  <pre className="text-xs overflow-auto max-h-96 bg-muted p-4 rounded">
                    {JSON.stringify(transformedSchema, null, 2)}
                  </pre>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Failed to transform schema. Check the validation results above.
              </AlertDescription>
            </Alert>
          )}
        </TabsContent>
      </Tabs>

      {/* Backend Schema Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Backend Schema (Raw)</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs overflow-auto max-h-96 bg-muted p-4 rounded">
            {JSON.stringify(currentResponse, null, 2)}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
