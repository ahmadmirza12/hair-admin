import React from "react";
import { Table, Card } from "@themesberg/react-bootstrap";
import commands from "../data/commands";

const CommandsTable = () => (
  <Card border="light" className="shadow-sm">
    <Card.Body>
      <Table hover responsive>
        <thead>
          <tr>
            <th>#</th>
            <th>Name</th>
            <th>Usage</th>
            <th>Description</th>
            <th>Link</th>
          </tr>
        </thead>
        <tbody>
          {commands.map((cmd) => (
            <tr key={cmd.id}>
              <td>{cmd.id}</td>
              <td>{cmd.name}</td>
              <td>{cmd.usage.join(", ")}</td>
              <td>{cmd.description}</td>
              <td>
                {typeof cmd.link === "string" ? (
                  <a href={cmd.link} target="_blank" rel="noopener noreferrer">Link</a>
                ) : (
                  cmd.link
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Card.Body>
  </Card>
);

export { CommandsTable };
